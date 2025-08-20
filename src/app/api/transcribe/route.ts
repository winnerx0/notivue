import { producer } from "../../../../queue";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { db } from "@/db";
import { transcript } from "@/db/schema";
import { randomUUID } from "crypto";
const MODEL = "gemini-2.5-flash";
const GEN_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

export const POST = async (req: NextRequest) => {
  // const client = new S3Client({
  //   forcePathStyle: true,
  //   region: "us-east-2",
  //   endpoint: "https://etbczfcwnpcylcvhyqmd.storage.supabase.co/storage/v1/s3",
  //   credentials: {
  //     accessKeyId: process.env.SUPABASE_ACCESS_KEY_ID!,
  //     secretAccessKey: process.env.SUPABASE_ACCESS_KEY_SECRET!,
  //   },
  // });
  try {
    const formData = (await req.formData()) as any;

    const meetingAudio = formData.get("meetingAudio") as File | null;

    const meetingId = formData.get("meetingId") as string;

    console.log(meetingId);

    if (!meetingAudio) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    //  await producer(JSON.stringify(meetingAudio));
    console.log(meetingAudio.size);

    const arrayBuffer = await meetingAudio.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // const uploadCommand = new PutObjectCommand({
    //   Bucket: "fiels",
    //   Key: `${Date.now()}-${meetingAudio.name}`,
    //   Body: buffer,
    //   ContentType: meetingAudio.type,
    // });

    // await client.send(uploadCommand);
    // console.log("done sending file to supabse s3");

    const body = {
      contents: [
        {
          parts: [
            {
              text: `
<TranscriptionRequest>
  <Task>
    Transcribe the given audio file into text. 
    - Identify and label each speaker (Speaker 1, Speaker 2, etc.).  
    - Ensure clear separation between speakers.  
  </Task>

  <Requirements>
    <Diarization enable="true" />
    <Punctuation normalize="true" /> 
    <NoiseEvents capture="false" />
    <UnclearAudio tag="[inaudible]" />
    <Timestamps include="false" /> 
  </Requirements>

  <Outputs>
    <Transcript format="text" includeConfidence="true" />
    <JSONOutput enabled="false" />
    <Summary enable="false" />
  </Outputs>

</TranscriptionRequest>

              `,
            },
            {
              inlineData: {
                mimeType: "audio/webm",
                data: buffer.toString("base64"),
              },
            },
          ],
        },
      ],
    };
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-goog-api-key": GEN_API_KEY!,
    };
    const r = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    if (!r.ok) {
      const errText = await r.json();
      console.error("Gemini API error:", errText);
      return NextResponse.json(
        { error: "Gemini API error", status: r.status, body: errText },
        { status: r.status }
      );
    }
    const json = await r.json();
    let transcription = "";
    if (Array.isArray(json.candidates) && json.candidates.length > 0) {
      const parts: any[] = json.candidates[0]?.content?.parts ?? [];
      transcription = parts
        .map((p) => (typeof p.text === "string" ? p.text : ""))
        .filter(Boolean)
        .join(" ");
    } else if (typeof json.text === "string") {
      transcription = json.text;
    } else {
      transcription = JSON.stringify(json);
    }

    const existingTranscript = await db.query.transcript.findFirst({
      where: (t, { eq }) => eq(t.meetingId, meetingId),
    });

    await db
      .insert(transcript)
      .values({
        id: existingTranscript?.id ?? randomUUID(),
        meetingId,
        content: transcription,
      })
      .onConflictDoUpdate({
        target: transcript.meetingId,
        set: {
          content:
            (existingTranscript?.content ?? "") +
            " " +
            transcription.replace("text", "").replaceAll("`", ""),
        },
      });
    return NextResponse.json({ message: "Successful" }, { status: 200 });
  } catch (err) {
    console.error("Error in transcribe route:", err);
    return NextResponse.json(
      { error: "Failed to transcribe audio", details: String(err) },
      { status: 500 }
    );
  }
};
