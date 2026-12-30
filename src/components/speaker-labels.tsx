"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "./ui/button";

type SpeakerRecording = {
  recordingId: string;
  status: "uploading" | "processing" | "complete" | "failed";
  turns: { speaker: string; start: number; end: number; text: string }[];
  speakerNames: Record<string, string>;
  createdAt: string;
};

type SpeakerData = { enabled: boolean; recordings: SpeakerRecording[] };
type PendingAudio = { recordingId: string; audio: Blob; status: "sending" | "submitted" | "failed" };

async function checkResponse(response: Response) {
  if (response.ok) return;
  const data = await response.json().catch(() => null);
  throw new Error(typeof data?.error === "string" ? data.error : "Could not load or save speaker labels.");
}

export function useSpeakerLabels(meetingId: string) {
  const [captureError, setCaptureError] = useState("");
  const [pending, setPending] = useState<PendingAudio | null>(null);
  const upload = useRef<AbortController | null>(null);
  const queryClient = useQueryClient();
  const queryKey = ["speaker-labels", meetingId];
  const endpoint = `/api/diarize?meetingId=${encodeURIComponent(meetingId)}`;

  const query = useQuery<SpeakerData>({
    queryKey,
    queryFn: async ({ signal }) => {
      const response = await fetch(endpoint, { signal, cache: "no-store" });
      await checkResponse(response);
      return response.json();
    },
    refetchInterval: ({ state }) => (
      (pending?.status === "submitted" &&
        !state.data?.recordings.some(({ recordingId }) => recordingId === pending.recordingId)) ||
      state.data?.recordings.some(({ status }) => status === "processing" || status === "uploading")
    ) ? 4_000 : false,
    refetchOnWindowFocus: false,
  });

  const individualURL = (recordingId: string) =>
    `${endpoint}&recordingId=${encodeURIComponent(recordingId)}`;
  const pendingRecording = pending
    ? query.data?.recordings.find(({ recordingId }) => recordingId === pending.recordingId)
    : undefined;

  useEffect(() => {
    if (pendingRecording?.status === "complete" || query.data?.enabled === false) {
      setPending(null);
    }
  }, [pendingRecording?.status, query.data?.enabled]);

  useEffect(() => () => upload.current?.abort(), []);

  async function cacheRecording(recording: SpeakerRecording, signal: AbortSignal) {
    await queryClient.cancelQueries({ queryKey });
    if (signal.aborted) return;
    queryClient.setQueryData<SpeakerData>(queryKey, (previous) => {
      if (!previous) return { enabled: true, recordings: [recording] };
      const existing = previous.recordings.some((entry) => entry.recordingId === recording.recordingId);
      return {
        ...previous,
        recordings: existing
          ? previous.recordings.map((entry) => entry.recordingId === recording.recordingId ? recording : entry)
          : [...previous.recordings, recording],
      };
    });
  }

  async function sendAudio(recordingId: string, audio: Blob) {
    if (upload.current) return;
    const controller = new AbortController();
    upload.current = controller;
    setCaptureError("");
    setPending({ recordingId, audio, status: "sending" });

    try {
      const response = await fetch(individualURL(recordingId), {
        method: "POST",
        headers: { "Content-Type": audio.type },
        body: audio,
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(120_000)]),
      });
      await checkResponse(response);
      const recording: SpeakerRecording = await response.json();
      await cacheRecording(recording, controller.signal);
      if (controller.signal.aborted) return;
      setPending({ recordingId, audio, status: "submitted" });
      void query.refetch();
    } catch (error) {
      if (!controller.signal.aborted) {
        setCaptureError(error instanceof Error ? error.message : "Could not upload the recording.");
        setPending({ recordingId, audio, status: "failed" });
      }
    } finally {
      if (upload.current === controller) upload.current = null;
    }
  }

  async function renameSpeaker(recordingId: string, speaker: string, name: string, signal: AbortSignal) {
    const response = await fetch(individualURL(recordingId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ speaker, name }),
      signal,
    });
    await checkResponse(response);
    const recording: SpeakerRecording = await response.json();
    await cacheRecording(recording, signal);
  }

  return {
    query,
    pending,
    pendingRecording,
    captureError,
    setCaptureError,
    sendAudio,
    renameSpeaker,
    discardAudio: () => {
      setPending(null);
      setCaptureError("");
    },
  };
}

function formatTimestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function SpeakerNameEditor({
  label,
  name,
  onSave,
}: {
  label: string;
  name: string;
  onSave: (name: string, signal: AbortSignal) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const value = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!value || value === name) return;
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setSaving(true);

    try {
      await onSave(value, AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]));
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : "Could not save this speaker name.");
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2">
        <span>{label}</span>
        <input
          key={name}
          name="name"
          defaultValue={name}
          required
          maxLength={80}
          className="w-32 rounded border bg-background px-2 py-1"
          aria-label={`Name for ${label}`}
        />
      </label>
      <Button size="sm" variant="outline" type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </Button>
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </form>
  );
}

export function SpeakerLabels({ feature }: { feature: ReturnType<typeof useSpeakerLabels> }) {
  const { query, pending, pendingRecording, captureError, sendAudio, renameSpeaker, discardAudio } = feature;
  const recordings = query.data?.recordings ?? [];
  const retryAvailable = pending && (pending.status === "failed" ||
    (pending.status === "submitted" && pendingRecording?.status === "failed"));

  if (!query.isError && !recordings.length && !captureError && !pending) return null;

  return (
    <details className="w-full max-w-4xl rounded-lg border px-4 py-2 text-sm" open>
      <summary className="cursor-pointer font-medium">Speaker labels</summary>
      <div className="max-h-48 space-y-4 overflow-y-auto pt-2">
        {query.isError && (
          <div className="flex items-center gap-2">
            <p role="alert">Could not refresh speaker labels.</p>
            <Button size="sm" type="button" variant="outline" onClick={() => void query.refetch()}>
              Refresh
            </Button>
          </div>
        )}
        {captureError && <p role="alert" className="text-destructive">{captureError}</p>}
        {pending?.status === "sending" && <p role="status">Uploading audio for speaker labels…</p>}
        {pending?.status === "submitted" && !pendingRecording && <p role="status">Preparing speaker labels…</p>}
        {retryAvailable && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" type="button" onClick={() => void sendAudio(pending.recordingId, pending.audio)}>
              Retry speaker labels
            </Button>
            <Button size="sm" type="button" variant="outline" onClick={discardAudio}>
              Discard local audio
            </Button>
          </div>
        )}
        {recordings.map((recording) => {
          const speakers = [...new Set(recording.turns.map(({ speaker }) => speaker))];
          const speakerLabel = (speaker: string) => `Speaker ${speakers.indexOf(speaker) + 1}`;
          const speakerName = (speaker: string) => Object.hasOwn(recording.speakerNames, speaker)
            ? recording.speakerNames[speaker]
            : speakerLabel(speaker);
          return (
            <section key={recording.recordingId} className="space-y-2 border-b pb-2 last:border-b-0">
              <h3 className="font-medium">
                Recording <time dateTime={recording.createdAt}>{new Date(recording.createdAt).toLocaleString()}</time>
              </h3>
              {(recording.status === "uploading" || recording.status === "processing") &&
                <p role="status">Identifying speakers…</p>}
              {recording.status === "failed" && <p role="alert">Could not identify the speakers in this recording.</p>}
              {recording.status === "complete" && (
                <>
                  {recording.turns.length === 0 && <p>No speaker turns were detected.</p>}
                  <ol className="space-y-1">
                    {recording.turns.map((turn, index) => (
                      <li key={index}>
                        <span className="text-muted-foreground">{formatTimestamp(turn.start)} </span>
                        <span className="font-medium">{speakerName(turn.speaker)} </span>
                        <span className="whitespace-pre-wrap">{turn.text}</span>
                      </li>
                    ))}
                  </ol>
                  {speakers.map((speaker) => (
                    <SpeakerNameEditor
                      key={speaker}
                      label={speakerLabel(speaker)}
                      name={speakerName(speaker)}
                      onSave={(name, signal) => renameSpeaker(recording.recordingId, speaker, name, signal)}
                    />
                  ))}
                </>
              )}
            </section>
          );
        })}
      </div>
    </details>
  );
}
