import { db } from "@/db";
import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import type { UIMessage } from "ai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";

const MEETING_ANALYSIS_PROMPT = `<system>
<prompt>
  <task>
    Answer the given questions based strictly on the provided transcript.
  </task>
  <instructions>
    <item>Return the output in HTML tags only, without any CSS or styling.</item>
    <item>Do not include markdown formatting.</item>
    <item>If the transcript does not provide enough information to answer, clearly state that.</item>
    <item>Ensure answers are factual, concise, and supported by the transcript content.</item>
  </instructions>
</prompt>
`;

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const body = await req.json();

  console.log(body);

  const { meetingId }: { meetingId: string } = body;

  const transcript = await db.query.transcript.findFirst({
    where: (t, { eq }) => eq(t.meetingId, meetingId),
  });

  if (!transcript) {
    return NextResponse.json(
      { message: "Meeting Does Not Exist" },
      {
        status: 404,
      }
    );
  }

  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: MEETING_ANALYSIS_PROMPT,
          },
          {
            type: "text",
            text: `*Transcript*: ${transcript.content}`,
          },
        ],
      },
      ...convertToModelMessages(body.messages),
    ],
  });

  return result.toUIMessageStreamResponse();
}
