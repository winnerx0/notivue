import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

const apiOrigin = "https://api.pyannote.ai";
const webhookToleranceSeconds = 15 * 60;
const audioTypes = new Set(["audio/webm", "audio/ogg", "audio/mp4", "audio/wav", "audio/x-wav"]);

const jobIdSchema = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);
const turnSchema = z.object({
  speaker: z.string().min(1).max(120),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  text: z.string(),
});

const jobSchema = z.object({
  jobId: jobIdSchema,
  status: z.enum(["created", "pending", "running", "succeeded", "failed", "canceled"]),
  output: z.object({
    turnLevelTranscription: z.array(turnSchema).optional(),
  }).nullish(),
});

export type DiarizationTurn = z.infer<typeof turnSchema>;
export type ProviderDiarization =
  | { status: "processing" }
  | { status: "complete"; turns: DiarizationTurn[] }
  | { status: "failed" };

export function diarizationEnabled() {
  return Boolean(process.env.PYANNOTE_API_KEY?.trim());
}

export function diarizationMediaUrl(meetingId: string, recordingId: string, attemptId: string) {
  return `media://notivue/${meetingId}/${recordingId}/${attemptId}`;
}

export async function submitDiarization(
  mediaUrl: string,
  audio: Uint8Array,
  mimeType: string,
): Promise<string> {
  if (!audioTypes.has(mimeType.split(";")[0].trim().toLowerCase())) {
    throw new Error("Unsupported diarization audio format");
  }
  const webhook = webhookUrl(mediaUrl);
  const response = await providerRequest("/v1/media/input", {
    method: "POST",
    body: JSON.stringify({ url: mediaUrl }),
  });
  const { url } = z.object({ url: z.url({ protocol: /^https$/ }) }).parse(await response.json());

  try {
    const upload = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/octet-stream" },
      body: new Uint8Array(audio),
      redirect: "error",
      signal: AbortSignal.timeout(90_000),
    });
    if (!upload.ok) {
      throw new Error(`pyannoteAI media upload failed (${upload.status})`);
    }
  } catch (error) {
    await cleanupDiarization(mediaUrl).catch(() => undefined);
    throw error;
  }

  const job = await providerRequest("/v1/diarize", {
    method: "POST",
    body: JSON.stringify({
      url: mediaUrl,
      model: "precision-3",
      transcription: true,
      transcriptionConfig: { model: "faster-whisper-large-v3-turbo" },
      ...(webhook && { webhook }),
    }),
  });
  return z.object({ jobId: jobIdSchema }).parse(await job.json()).jobId;
}

export async function fetchDiarization(jobId: string): Promise<ProviderDiarization> {
  const id = jobIdSchema.parse(jobId);
  const response = await providerRequest(`/v1/jobs/${id}`).catch((error: unknown) => {
    if (error instanceof PyannoteRequestError && error.status === 404) return null;
    throw error;
  });
  if (!response) return { status: "failed" };
  const job = parseJob(await response.json());
  if (job.jobId !== id) {
    throw new Error("Unexpected pyannoteAI job ID");
  }
  return job.result;
}

export function verifyDiarizationWebhook(
  rawBody: string | Uint8Array,
  signatureHeader: string | null,
  timestampHeader: string | null,
) {
  const secret = process.env.PYANNOTE_WEBHOOK_SECRET?.trim();
  if (!secret || !signatureHeader || !/^[a-fA-F0-9]{64}$/.test(signatureHeader) ||
      !timestampHeader || !/^\d{1,12}$/.test(timestampHeader)) {
    return false;
  }
  const age = Math.abs(Date.now() / 1000 - Number(timestampHeader));
  if (age > webhookToleranceSeconds) return false;

  const expected = createHmac("sha256", secret)
    .update(`v0:${timestampHeader}:`)
    .update(rawBody)
    .digest();
  return timingSafeEqual(expected, Buffer.from(signatureHeader, "hex"));
}

export function parseDiarizationEvent(rawBody: string) {
  return parseJob(JSON.parse(rawBody));
}

export function webhookDiarizationMedia(callbackUrl: URL) {
  const mediaUrl = callbackUrl.searchParams.get("media");
  const token = callbackUrl.searchParams.get("mediaToken");
  if (!mediaUrl || !token || !/^[a-f0-9]{64}$/.test(token)) return null;

  const expectedToken = callbackMediaToken(mediaUrl);
  if (!expectedToken || !timingSafeEqual(expectedToken, Buffer.from(token, "hex"))) return null;

  const parts = mediaUrl.match(/^media:\/\/notivue\/([^/]+)\/([^/]+)\/([^/]+)$/);
  if (!parts || !parts.slice(1).every((part) => z.uuid().safeParse(part).success)) return null;

  const [, meetingId, recordingId, attemptId] = parts;
  return { meetingId, recordingId, attemptId, mediaUrl };
}

export async function cleanupDiarization(mediaUrl: string, jobId?: string) {
  const removeMedia = `/v1/media?${new URLSearchParams({ url: mediaUrl })}`;
  const paths = [removeMedia];
  if (jobId) paths.push(`/v1/jobs/${jobIdSchema.parse(jobId)}/output`);

  await Promise.all(paths.map((path) => providerRequest(path, { method: "DELETE" })));
}

function parseJob(input: unknown): { jobId: string; result: ProviderDiarization } {
  const job = jobSchema.parse(input);
  if (job.status === "succeeded") {
    const providerTurns = job.output?.turnLevelTranscription;
    if (!providerTurns) return { jobId: job.jobId, result: { status: "failed" } };

    const turns = providerTurns
      .map((turn) => ({ ...turn, text: turn.text.trim() }))
      .filter((turn) => turn.text && turn.end > turn.start)
      .sort((left, right) => left.start - right.start);
    return { jobId: job.jobId, result: { status: "complete", turns } };
  }
  if (job.status === "canceled" || job.status === "failed") {
    return { jobId: job.jobId, result: { status: "failed" } };
  }
  return { jobId: job.jobId, result: { status: "processing" } };
}

function webhookUrl(mediaUrl: string) {
  const configuredUrl = process.env.PYANNOTE_WEBHOOK_URL?.trim();
  if (!configuredUrl) return undefined;
  const token = callbackMediaToken(mediaUrl);
  if (!token) {
    throw new Error("pyannoteAI webhook signing secret is required when a webhook URL is set");
  }

  const url = new URL(configuredUrl);
  if (url.protocol !== "https:" || url.username || url.password || url.hash) {
    throw new Error("pyannoteAI webhook needs a public HTTPS URL");
  }
  url.searchParams.set("media", mediaUrl);
  url.searchParams.set("mediaToken", token.toString("hex"));
  return url.toString();
}

function callbackMediaToken(mediaUrl: string) {
  const secret = process.env.PYANNOTE_WEBHOOK_SECRET?.trim();
  return secret && createHmac("sha256", secret)
    .update("notivue-pyannote-media-v1:")
    .update(mediaUrl)
    .digest();
}

class PyannoteRequestError extends Error {
  constructor(method: string, readonly status: number) {
    super(`pyannoteAI ${method} request failed (${status})`);
  }
}

async function providerRequest(path: string, init?: RequestInit) {
  const apiKey = process.env.PYANNOTE_API_KEY?.trim();
  if (!apiKey) throw new Error("pyannoteAI is not configured");

  const response = await fetch(new URL(path, apiOrigin), {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      ...(init?.body && { "Content-Type": "application/json" }),
    },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok && !(init?.method === "DELETE" && response.status === 404)) {
    throw new PyannoteRequestError(init?.method ?? "GET", response.status);
  }
  return response;
}
