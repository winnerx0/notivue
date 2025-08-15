import { Queue, Worker } from "bullmq";

const MODEL = "gemini-2.5-pro";
const GEN_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

const connection = {
  port: 6379,
  host: process.env.REDIS_HOST!,
  password: process.env.REDIS_PASSWORD!,
  tls: {},
};

const queue = new Queue("transcription", {
  connection: {
    ...connection,
    connectTimeout: 30000,
  },
});

export const producer = async (event: any) => {
  await queue.add("transcribe", { event });

  return { message: "New event enqueued" };
};

const worker = new Worker(
  "transcription",
  async (job) => {
    console.log(`Processing job ${job.id} with data:`, job.data.event);

    const arrayBuffer = await JSON.parse(
      job.data.event.meetingAudio
    ).arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const body = {
      contents: [
        {
          parts: [
            { text: "Transcribe the following audio." },
            {
              inlineData: {
                mimeType: "audio/webm",
                data: base64,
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

      throw new Error(errText);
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

    // Here you'd save the transcript to DB
    console.log(`Job ${job.id} completed with transcript: ${transcription}`);

    return transcription;
  },
  { connection: { ...connection, connectTimeout: 30000 } }
);

// Optional: logging
worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});
worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed: ${err.message}`);
});
