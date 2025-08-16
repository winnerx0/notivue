import { db } from "@/db";
import { message, roleEnum, type Message } from "@/db/schema";
import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import type { UIMessage } from "ai";
import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";

const MEETING_ANALYSIS_PROMPT = `
<prompt>
 <task>
 Answer the given questions based strictly on the provided transcript.
 </task>
 <instructions>
 <item>Return the output in HTML tags only.</item>
 <item>Do not include CSS, styling, markdown formatting, or any whitespace such as newlines, spaces, or indentation.</item>
 <item>If the transcript does not provide enough information to answer, clearly state that.</item>
 <item>Ensure answers are factual, concise, and supported by the transcript content.</item>
 </instructions>
</prompt>
`;

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { messages }: { messages: UIMessage[] } = body;
  const { meetingId }: { meetingId: string } = body;

  const transcript = await db.query.transcript.findFirst({
    where: (t, { eq }) => eq(t.meetingId, meetingId),
  });

  if (!transcript) {
    return NextResponse.json(
      { message: "Meeting Does Not Exist" },
      { status: 404 }
    );
  }

  const msgs = messages.map((m) => ({
    id: randomUUID(),
    meetingId: meetingId,
    content: getMessageText(m),
    role: m.role === "user" ? "user" : "ai",
    createdAt: new Date(),
  })) satisfies Message[];

  console.log(msgs);

  //todo: make user and ai message be in a transaction
  await db.insert(message).values(msgs[msgs.length - 1]);

  // Stream AI response
  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: MEETING_ANALYSIS_PROMPT },
          { type: "text", text: `*Transcript*: ${transcript.content}` },
        ],
      },
      ...convertToModelMessages(messages),
    ],
    onFinish: async ({ text }) => {
      await db.insert(message).values([
        {
          meetingId,
          role: "ai",
          content: text,
          createdAt: new Date()
        }
      ]);
    },
  });

  // Capture the AI output as it streams and save to DB

  return result.toUIMessageStreamResponse();
}

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join(" ");
}
