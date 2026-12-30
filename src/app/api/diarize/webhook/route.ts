import { db } from "@/db";
import { diarizationRecording } from "@/db/schema";
import { cleanupTerminalRecording, persistDiarizationResult, recordingKey } from "@/lib/diarization-jobs";
import {
  cleanupDiarization,
  parseDiarizationEvent,
  verifyDiarizationWebhook,
  webhookDiarizationMedia,
} from "@/lib/pyannote";
import { eq } from "drizzle-orm";

const MAX_WEBHOOK_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const signature = req.headers.get("X-Signature");
  const timestamp = req.headers.get("X-Request-Timestamp");
  if (!signature || !timestamp) return new Response(null, { status: 401 });

  const reader = req.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_WEBHOOK_BYTES) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const raw = Buffer.concat(chunks, length);
  if (!verifyDiarizationWebhook(raw, signature, timestamp)) {
    return new Response(null, { status: 401 });
  }

  let event;
  try {
    event = parseDiarizationEvent(raw.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  const recording = await db.query.diarizationRecording.findFirst({
    where: eq(diarizationRecording.providerJobId, event.jobId),
  });
  if (event.result.status === "processing") return new Response(null, { status: 204 });

  if (!recording) {
    const media = webhookDiarizationMedia(new URL(req.url));
    if (!media) return new Response(null, { status: 503 });

    const current = await db.query.diarizationRecording.findFirst({
      columns: { attemptId: true, status: true, providerJobId: true },
      where: recordingKey(media.meetingId, media.recordingId),
    });
    if (current?.providerJobId === event.jobId || (current?.attemptId === media.attemptId &&
        (current.status === "uploading" || current.status === "processing"))) {
      // The provider can finish before the submit request saves its job ID.
      return new Response(null, { status: 503 });
    }

    try {
      await cleanupDiarization(media.mediaUrl, event.jobId);
    } catch {
      return new Response(null, { status: 503 });
    }
    return new Response(null, { status: 204 });
  }

  if (recording.status === "processing") await persistDiarizationResult(recording, event.result);
  else if (recording.needsCleanup) await cleanupTerminalRecording(recording);

  // Meeting deletion can race with the conditional update above.
  const remaining = await db.query.diarizationRecording.findFirst({
    columns: { providerJobId: true },
    where: recordingKey(recording.meetingId, recording.recordingId),
  });
  if (remaining?.providerJobId !== event.jobId) {
    const media = webhookDiarizationMedia(new URL(req.url));
    if (media?.attemptId === recording.attemptId) {
      try {
        await cleanupDiarization(media.mediaUrl, event.jobId);
      } catch {
        return new Response(null, { status: 503 });
      }
    }
  }
  return new Response(null, { status: 204 });
}
