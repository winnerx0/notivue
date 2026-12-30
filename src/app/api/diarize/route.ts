import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { diarizationRecording } from "@/db/schema";
import { auth } from "@/lib/auth";
import {
  advanceRecording,
  cleanupTerminalRecording,
  publicRecording,
  recordingKey,
} from "@/lib/diarization-jobs";
import { findOwnedMeeting, meetingIdSchema } from "@/lib/meeting-access";
import {
  cleanupDiarization,
  diarizationEnabled,
  diarizationMediaUrl,
  submitDiarization,
} from "@/lib/pyannote";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

const MAX_AUDIO_BYTES = 50 * 1024 * 1024;
const AUDIO_TYPES = new Set(["audio/webm", "audio/ogg", "audio/mp4", "audio/wav"]);
const renameSchema = z.object({
  speaker: z.string().min(1).max(128),
  name: z.string().trim().min(1).max(80).regex(/^[^\p{Cc}]+$/u),
});

export const maxDuration = 180;

export async function GET(req: Request) {
  const current = await authorize(req);
  if (current instanceof Response) return current;

  const recordings = await db.query.diarizationRecording.findMany({
    where: eq(diarizationRecording.meetingId, current.meetingId),
    orderBy: (row, { asc }) => asc(row.createdAt),
  });

  const enabled = diarizationEnabled();
  const results = enabled ? await Promise.all(recordings.map(advanceRecording)) : recordings;
  return Response.json({ enabled, recordings: results.map(publicRecording) }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid request origin", 403);
  const current = await authorize(req);
  if (current instanceof Response) return current;
  const { meetingId } = current;
  const recordingId = selectedRecording(req);
  if (!recordingId) return fail("Invalid recording ID", 400);
  if (!diarizationEnabled()) return fail("Speaker labeling is not configured", 503);

  const mediaType = req.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase();
  const mimeType = mediaType === "audio/x-wav" ? "audio/wav" : mediaType;
  if (!mimeType || !AUDIO_TYPES.has(mimeType)) return fail("Unsupported recording format", 415);
  if (Number(req.headers.get("Content-Length")) > MAX_AUDIO_BYTES) {
    return fail("Recording exceeds 50 MiB", 413);
  }

  const key = recordingKey(meetingId, recordingId);
  const attemptId = randomUUID();
  const [attempt] = await db.insert(diarizationRecording).values({
    meetingId, recordingId, attemptId, status: "uploading",
  }).onConflictDoUpdate({
    target: [diarizationRecording.meetingId, diarizationRecording.recordingId],
    set: { attemptId, providerJobId: null, status: "uploading", checkedAt: null, updatedAt: new Date() },
    setWhere: and(eq(diarizationRecording.status, "failed"), eq(diarizationRecording.needsCleanup, false)),
  }).returning();

  if (!attempt) {
    const existing = await db.query.diarizationRecording.findFirst({ where: key });
    if (!existing) return fail("Recording not found", 404);
    if (existing.status === "failed") return fail("Recording cleanup is pending. Try again shortly.", 409);
    return Response.json(publicRecording(existing), { status: 202 });
  }

  const sameAttempt = and(
    key,
    eq(diarizationRecording.attemptId, attemptId),
    eq(diarizationRecording.status, "uploading")
  );
  const mediaUrl = diarizationMediaUrl(meetingId, recordingId, attemptId);
  let cleanupNeeded = false;
  let jobId: string | undefined;

  try {
    const audio = await readUpload(req.body, req.signal);
    if (audio.byteLength === 0) throw new UploadError("Recording is empty", 400);

    cleanupNeeded = true;
    jobId = await submitDiarization(mediaUrl, audio, mimeType);
    const [queued] = await db.update(diarizationRecording).set({
      providerJobId: jobId,
      status: "processing",
      updatedAt: new Date(),
    }).where(sameAttempt).returning();
    if (!queued) {
      await cleanupDiarization(mediaUrl, jobId);
      return fail("Recording is no longer available", 409);
    }

    return Response.json(publicRecording(queued), { status: 202 });
  } catch (error) {
    const [failed] = await db.update(diarizationRecording).set({
      providerJobId: jobId,
      status: "failed",
      updatedAt: new Date(),
      needsCleanup: cleanupNeeded,
    }).where(sameAttempt).returning();
    if (failed && cleanupNeeded) await cleanupTerminalRecording(failed);
    else if (cleanupNeeded) await cleanupDiarization(mediaUrl, jobId).catch(() => {});
    if (error instanceof UploadError) return fail(error.message, error.status);
    return fail("Could not submit the recording for speaker labeling", 502);
  }
}

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid request origin", 403);
  const current = await authorize(req);
  if (current instanceof Response) return current;
  const recordingId = selectedRecording(req);
  if (!recordingId) return fail("Invalid recording ID", 400);

  const input = renameSchema.safeParse(await req.json().catch(() => null));
  if (!input.success) return fail("Enter a speaker name of up to 80 characters", 400);
  const { speaker, name } = input.data;
  const key = recordingKey(current.meetingId, recordingId);
  const recording = await db.query.diarizationRecording.findFirst({ where: key });
  if (!recording || recording.status !== "complete") return fail("Recording not found", 404);
  if (!recording.turns.some((turn) => turn.speaker === speaker)) return fail("Speaker not found", 404);

  const [updated] = await db.update(diarizationRecording).set({
    speakerNames: sql`jsonb_set(${diarizationRecording.speakerNames}, ARRAY[${speaker}], to_jsonb(${name}::text))`,
    updatedAt: new Date(),
  }).where(key).returning();
  if (!updated) return fail("Recording not found", 404);
  return Response.json(publicRecording(updated));
}

async function authorize(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return fail("Authentication required", 401);

  const input = meetingIdSchema.safeParse(new URL(req.url).searchParams.get("meetingId"));
  if (!input.success) return fail("Invalid meeting ID", 400);
  if (!(await findOwnedMeeting(input.data, session.user.id))) return fail("Meeting not found", 404);
  return { meetingId: input.data };
}

function selectedRecording(req: Request) {
  const input = z.uuid().safeParse(new URL(req.url).searchParams.get("recordingId"));
  return input.success ? input.data : null;
}

function sameOrigin(req: Request) {
  const expectedUrl = process.env.BETTER_AUTH_URL || new URL(req.url).origin;
  return req.headers.get("Origin") === new URL(expectedUrl).origin;
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

class UploadError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function readUpload(body: ReadableStream<Uint8Array> | null, signal: AbortSignal) {
  if (!body) throw new UploadError("Recording is empty", 400);
  const reader = body.getReader();
  const timeout = AbortSignal.timeout(60_000);
  const cancelled = AbortSignal.any([signal, timeout]);
  const abortRead = () => { void reader.cancel().catch(() => {}); };
  const chunks: Uint8Array[] = [];
  let length = 0;

  cancelled.addEventListener("abort", abortRead, { once: true });
  try {
    cancelled.throwIfAborted();
    for (;;) {
      const { value, done } = await reader.read();
      if (timeout.aborted) throw new UploadError("Recording upload timed out", 408);
      cancelled.throwIfAborted();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_AUDIO_BYTES) {
        await reader.cancel();
        throw new UploadError("Recording exceeds 50 MiB", 413);
      }
      chunks.push(value);
    }
  } finally {
    cancelled.removeEventListener("abort", abortRead);
    reader.releaseLock();
  }

  return Buffer.concat(chunks, length);
}
