import { startSpeakerCapture, type SpeakerAudioCallbacks } from "./speaker-capture";

const sampleRate = 24_000;
const maxQueuedSegments = 12;
const flushTimeoutMs = 1_500;
const requestTimeoutMs = 50_000;

type CaptureCallbacks = {
  onTranscript: (text: string) => void;
  onFailure: (error: Error) => void;
  speakerAudio?: SpeakerAudioCallbacks;
};

type CaptureMessage =
  | { type: "segment"; data: ArrayBuffer }
  | { type: "finished" };

type Segment = { id: string; data: ArrayBuffer };

export type MeetingCapture = { stop: () => Promise<void> };

class TranscriptionError extends Error {
  constructor(message: string, readonly retryable: boolean) {
    super(message);
  }
}

async function readError(response: Response) {
  const body = await response.json().catch(() => null);
  const message = typeof body?.error === "string"
    ? body.error
    : "The transcription service could not process your recording.";
  return new TranscriptionError(
    message,
    response.status === 409 || response.status === 429 || response.status >= 500,
  );
}

async function withRetry<T>(request: () => Promise<T>): Promise<T> {
  for (const delay of [600, 1_200, 2_400]) {
    try {
      return await request();
    } catch (error) {
      if (!(error instanceof TypeError) &&
          !(error instanceof DOMException && error.name === "TimeoutError") &&
          !(error instanceof TranscriptionError && error.retryable)) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return request();
}

export async function startMeetingCapture(
  meetingId: string,
  signal: AbortSignal,
  callbacks: CaptureCallbacks,
): Promise<MeetingCapture> {
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
    throw new Error("Microphone recording requires a supported browser and a secure connection.");
  }

  const context = new AudioContext({ sampleRate });
  let stream: MediaStream | undefined;
  const resume = context.resume();
  // Observe resume immediately, even while the browser shows its permission prompt.
  void resume.catch(() => undefined);
  function release() {
    stream?.getTracks().forEach((track) => track.stop());
    void context.close().catch(() => undefined);
  }
  signal.addEventListener("abort", release, { once: true });

  try {
    signal.throwIfAborted();
    if (context.sampleRate !== sampleRate || !context.audioWorklet) {
      throw new Error("This browser cannot capture audio in the required format.");
    }

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    signal.throwIfAborted();
    await context.audioWorklet.addModule("/audio/meeting-pcm.js");
    await resume;
    signal.throwIfAborted();
    return attachCapture(context, stream, meetingId, callbacks);
  } catch (error) {
    release();
    throw error;
  } finally {
    signal.removeEventListener("abort", release);
  }
}

function attachCapture(
  context: AudioContext,
  stream: MediaStream,
  meetingId: string,
  callbacks: CaptureCallbacks,
): MeetingCapture {
  const source = context.createMediaStreamSource(stream);
  const worklet = new AudioWorkletNode(context, "meeting-pcm", {
    channelCount: 1,
    channelCountMode: "explicit",
    outputChannelCount: [1],
  });

  const recordingId = crypto.randomUUID();
  const params = new URLSearchParams({ meetingId, recordingId });
  const baseURL = `/api/transcribe?${params}`;
  const segments: Segment[] = [];
  let draining: Promise<void> | undefined;
  let stopping: Promise<void> | undefined;
  let flushDone: (() => void) | undefined;
  let failure: Error | undefined;
  let captureWarning: Error | undefined;
  let atCapacity = false;
  let submittedAudio = false;

  function reportFailure(error: unknown) {
    if (failure) return;
    failure = error instanceof TranscriptionError
      ? error
      : new Error("Recording or transcription was interrupted. You can start a new recording.");
    segments.length = 0;
    callbacks.onFailure(failure);
    void stop().catch(() => undefined);
  }

  function stopWithWarning(message: string) {
    if (captureWarning) return;
    captureWarning = new Error(message);
    callbacks.onFailure(captureWarning);
    void stop().catch(() => undefined);
  }

  function processSegments() {
    if (draining || failure) return;

    draining = (async () => {
      while (segments.length && !failure) {
        const segment = segments.shift()!;
        submittedAudio = true;
        const transcription = await withRetry(async () => {
          const response = await fetch(`${baseURL}&segmentId=${segment.id}`, {
            method: "POST",
            headers: { "Content-Type": "audio/pcm" },
            body: segment.data,
            signal: AbortSignal.timeout(requestTimeoutMs),
          });
          if (!response.ok) throw await readError(response);

          const data: unknown = await response.json();
          if (!data || typeof data !== "object" ||
              !("transcription" in data) || typeof data.transcription !== "string") {
            throw new TranscriptionError("The transcription service returned an invalid response.", true);
          }
          return data.transcription;
        });
        if (transcription && !failure) callbacks.onTranscript(transcription);
      }
    })().catch(reportFailure).finally(() => {
      draining = undefined;
      if (segments.length) processSegments();
    });
  }

  worklet.port.onmessage = ({ data }: MessageEvent<CaptureMessage>) => {
    if (data.type === "finished") {
      flushDone?.();
      return;
    }
    if (failure || atCapacity) return;
    if (segments.length >= maxQueuedSegments) {
      atCapacity = true;
      stopWithWarning(
        "The recording stopped after transcription fell behind. The saved transcript may be incomplete.",
      );
      return;
    }

    segments.push({ id: crypto.randomUUID(), data: data.data });
    processSegments();
  };
  worklet.onprocessorerror = reportFailure;
  function microphoneDisconnected() {
    stopWithWarning("The recording stopped because the microphone disconnected.");
  }
  const tracks = stream.getAudioTracks();
  tracks.forEach((track) => track.addEventListener("ended", microphoneDisconnected));

  source.connect(worklet);
  // Keep the worklet running. It writes no audio to its output.
  worklet.connect(context.destination);
  const stopSpeakerCapture = callbacks.speakerAudio
    ? startSpeakerCapture(stream, recordingId, callbacks.speakerAudio)
    : undefined;

  function stop() {
    if (stopping) return stopping;

    stopping = (async () => {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      const flushed = new Promise<boolean>((resolve) => {
        flushDone = () => resolve(true);
        timeout = setTimeout(() => resolve(false), flushTimeoutMs);
        worklet.port.postMessage("flush");
      });

      stopSpeakerCapture?.();
      tracks.forEach((track) => {
        track.removeEventListener("ended", microphoneDisconnected);
        track.stop();
      });
      const receivedTail = await flushed;
      clearTimeout(timeout);
      worklet.port.close();
      worklet.disconnect();
      source.disconnect();
      await context.close().catch(() => undefined);

      if (!receivedTail && !failure) {
        failure = new Error("Could not capture the end of the recording.");
      }

      while (draining) await draining;
      if (submittedAudio) {
        try {
          await withRetry(async () => {
            const response = await fetch(baseURL, {
              method: "DELETE",
              signal: AbortSignal.timeout(requestTimeoutMs),
            });
            if (!response.ok) throw await readError(response);
          });
        } catch (error) {
          if (!failure) {
            throw new Error("The recording stopped, but its transcription session could not be closed.");
          }
        }
      }
      if (failure) throw failure;
      if (captureWarning) throw captureWarning;
    })();
    return stopping;
  }

  return { stop };
}
