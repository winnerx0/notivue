const maximumBytes = 50 * 1024 * 1024;
const mimeTypes = [
  "audio/webm;codecs=opus",
  "audio/ogg;codecs=opus",
  "audio/mp4",
  "audio/wav",
];

export type SpeakerAudioCallbacks = {
  onAudio: (recordingId: string, audio: Blob) => void;
  onError: (message: string) => void;
};

export function startSpeakerCapture(
  stream: MediaStream,
  recordingId: string,
  callbacks: SpeakerAudioCallbacks,
) {
  const chunks: Blob[] = [];
  let size = 0;
  let failed = false;
  let recorder: MediaRecorder;

  function fail(message: string) {
    if (failed) return;
    failed = true;
    chunks.length = 0;
    callbacks.onError(message);
  }

  try {
    const mimeType = mimeTypes.find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      fail("This browser cannot record audio for speaker labels.");
      return;
    }

    recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 48_000 });
    recorder.ondataavailable = ({ data }) => {
      if (failed || !data.size) return;
      size += data.size;
      if (size > maximumBytes) {
        fail("This recording exceeded the 50 MiB limit for speaker labels.");
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      chunks.push(data);
    };
    recorder.onerror = () => fail("Could not capture audio for speaker labels.");
    recorder.onstop = () => {
      if (failed) return;
      if (!size) {
        fail("There was no audio to send for speaker labels.");
        return;
      }
      try {
        callbacks.onAudio(recordingId, new Blob(chunks, { type: recorder.mimeType || mimeType }));
      } finally {
        chunks.length = 0;
      }
    };
    recorder.start(1_000);
  } catch {
    fail("Could not start recording audio for speaker labels.");
    return;
  }

  return () => {
    if (recorder.state === "inactive") return;
    try {
      recorder.stop();
    } catch {
      fail("Could not finish recording audio for speaker labels.");
    }
  };
}
