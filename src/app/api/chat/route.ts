import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import type { UIMessage } from "ai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";

const MEETING_ANALYSIS_PROMPT = `<system>
Anwser the questions based on the transcript and give response in HTML tags no styling just HTML tags
`;

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages, meetingAnalysis } = await req.json();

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
            text: `*Transcript*: ${meetingAnalysis}`,
          },
        ],
      },
      ...convertToModelMessages(messages),
    ],
  });

  return result.toUIMessageStreamResponse();
}
