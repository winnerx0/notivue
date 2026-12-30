import "server-only";

import { db } from "@/db";
import { diarizationRecording } from "@/db/schema";
import {
  cleanupDiarization,
  diarizationMediaUrl,
  fetchDiarization,
  type ProviderDiarization,
} from "@/lib/pyannote";
import { and, eq, isNull, lt, or } from "drizzle-orm";

export type DiarizationRecording = typeof diarizationRecording.$inferSelect;

export function recordingKey(meetingId: string, recordingId: string) {
  return and(eq(diarizationRecording.meetingId, meetingId), eq(diarizationRecording.recordingId, recordingId));
}

function sameAttempt(recording: DiarizationRecording) {
  return and(
    recordingKey(recording.meetingId, recording.recordingId),
    eq(diarizationRecording.attemptId, recording.attemptId)
  );
}

export function publicRecording(recording: DiarizationRecording) {
  return {
    recordingId: recording.recordingId,
    status: recording.status,
    turns: recording.turns,
    speakerNames: recording.speakerNames,
    createdAt: recording.createdAt.toISOString(),
  };
}

export async function advanceRecording(recording: DiarizationRecording) {
  if (recording.needsCleanup) {
    await cleanupTerminalRecording(recording);
    return recording;
  }

  if (recording.status === "uploading" && Date.now() - recording.updatedAt.getTime() > 180_000) {
    const [expired] = await db.update(diarizationRecording).set({
      status: "failed", needsCleanup: true, updatedAt: new Date(), checkedAt: null,
    }).where(and(sameAttempt(recording), eq(diarizationRecording.status, "uploading"))).returning();
    if (expired) {
      await cleanupTerminalRecording(expired);
      return expired;
    }
  }

  if (recording.status !== "processing" || !recording.providerJobId) return recording;
  const cutoff = new Date(Date.now() - 5_000);
  if (recording.checkedAt && recording.checkedAt > cutoff) return recording;

  const [claimed] = await db.update(diarizationRecording).set({ checkedAt: new Date() }).where(and(
    sameAttempt(recording),
    eq(diarizationRecording.status, "processing"),
    or(isNull(diarizationRecording.checkedAt), lt(diarizationRecording.checkedAt, cutoff))
  )).returning();
  if (!claimed) return recording;

  try {
    return await persistDiarizationResult(claimed, await fetchDiarization(recording.providerJobId));
  } catch {
    // Leave transient provider errors recoverable by polling or a signed webhook.
    return recording;
  }
}

export async function persistDiarizationResult(
  recording: DiarizationRecording,
  result: ProviderDiarization
) {
  if (result.status === "processing") return recording;

  const [updated] = await db.update(diarizationRecording).set({
    status: result.status,
    turns: result.status === "complete" ? result.turns : [],
    updatedAt: new Date(),
    checkedAt: null,
    needsCleanup: true,
  }).where(and(sameAttempt(recording), eq(diarizationRecording.status, "processing"))).returning();

  if (updated) {
    await cleanupTerminalRecording(updated);
    return updated;
  }
  return await db.query.diarizationRecording.findFirst({
    where: recordingKey(recording.meetingId, recording.recordingId),
  }) ?? recording;
}

export async function cleanupTerminalRecording(recording: DiarizationRecording) {
  const cutoff = new Date(Date.now() - 30_000);
  if (recording.checkedAt && recording.checkedAt > cutoff) return;

  const [claimed] = await db.update(diarizationRecording).set({ checkedAt: new Date() }).where(and(
    sameAttempt(recording),
    eq(diarizationRecording.needsCleanup, true),
    or(isNull(diarizationRecording.checkedAt), lt(diarizationRecording.checkedAt, cutoff))
  )).returning();
  if (!claimed) return;

  try {
    await cleanupDiarization(
      diarizationMediaUrl(recording.meetingId, recording.recordingId, recording.attemptId),
      recording.providerJobId ?? undefined
    );
    await db.update(diarizationRecording).set({ needsCleanup: false }).where(sameAttempt(recording));
  } catch {
    // Keep the durable result and allow a later request to retry temporary media cleanup.
  }
}
