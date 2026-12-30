"use client";

import { BotIcon, PlayIcon, SendIcon, StopCircleIcon, UserIcon } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";
import type { Message } from "@/db/schema";
import AIWaitingIndicator from "./ai-waiting-indicator";
import Loading from "./loading";
import { startMeetingCapture, type MeetingCapture } from "./meeting-capture";
import { SpeakerLabels, useSpeakerLabels } from "./speaker-labels";
import { Button } from "./ui/button";

const questionLimit = 300;
type RecordingStatus = "idle" | "starting" | "recording" | "finishing";

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function legacyAssistantText(text: string) {
  return text
    .replace(/<\s*br\s*\/?>|<\s*\/\s*(?:p|li|ul|ol|h[1-6]|blockquote)\s*>/gi, "\n")
    .replace(/<\/?(?:p|li|ul|ol|h[1-6]|b|strong|i|em|code|pre|blockquote)(?:\s[^<>]*)?>/gi, "")
    .trim();
}

function asChatMessage(message: Pick<Message, "id" | "role" | "content">): UIMessage {
  return {
    id: message.id,
    role: message.role === "ai" ? "assistant" : "user",
    parts: [{
      type: "text",
      text: message.role === "ai" ? legacyAssistantText(message.content) : message.content,
    }],
  };
}

function Meeting({ meetingId }: { meetingId: string }) {
  const history = trpc.getMessages.useQuery(meetingId, {
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: "always",
  });
  const transcript = trpc.getTranscript.useQuery(meetingId, {
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: "always",
  });
  const { data: session, isPending } = authClient.useSession();

  if (history.isPending || transcript.isPending ||
      (!history.isFetchedAfterMount && history.isFetching) ||
      (!transcript.isFetchedAfterMount && transcript.isFetching) || (isPending && !session)) {
    return <Loading />;
  }

  if (history.data === undefined || transcript.data === undefined || !session) {
    return (
      <div role="alert" className="mx-auto max-w-md py-8 text-center">
        <p>Could not open this meeting.</p>
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => {
            void history.refetch();
            void transcript.refetch();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <MeetingConversation
      key={meetingId}
      meetingId={meetingId}
      initialMessages={[...history.data].reverse().map(asChatMessage)}
      initialTranscript={transcript.data ?? ""}
      userName={session.user.name}
      userImage={session.user.image}
    />
  );
}

function MeetingConversation({
  meetingId,
  initialMessages,
  initialTranscript,
  userName,
  userImage,
}: {
  meetingId: string;
  initialMessages: UIMessage[];
  initialTranscript: string;
  userName: string;
  userImage?: string | null;
}) {
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>("idle");
  const [recordingError, setRecordingError] = useState("");
  const [includeSpeakerLabels, setIncludeSpeakerLabels] = useState(false);
  const [meetingLength, setMeetingLength] = useState(0);
  const [transcript, setTranscript] = useState(initialTranscript);
  const [input, setInput] = useState("");
  const [questionError, setQuestionError] = useState("");
  const capture = useRef<MeetingCapture | null>(null);
  const startRequest = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const speakerLabels = useSpeakerLabels(meetingId);
  const { messages, sendMessage, status, error, clearError } = useChat({
    id: meetingId,
    messages: initialMessages,
  });

  const asking = status === "submitted" || status === "streaming";
  const hasSpeakerTranscript = speakerLabels.query.data?.recordings.some(({ status, turns }) =>
    status === "complete" && turns.some(({ text }) => Boolean(text.trim()))
  );
  const canAsk = Boolean(transcript.trim() || hasSpeakerTranscript) && !asking;
  const recording = recordingStatus === "recording";
  const uploadingSpeakerAudio = speakerLabels.pending?.status === "sending";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      startRequest.current?.abort();
      void capture.current?.stop().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setMeetingLength(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => {
    if (recordingStatus !== "recording" && recordingStatus !== "finishing" && !uploadingSpeakerAudio) return;

    function confirmLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", confirmLeaving);
    return () => window.removeEventListener("beforeunload", confirmLeaving);
  }, [recordingStatus, uploadingSpeakerAudio]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function finishRecording(activeCapture: MeetingCapture) {
    if (mounted.current) setRecordingStatus("finishing");
    try {
      await activeCapture.stop();
    } catch (error) {
      if (mounted.current) {
        setRecordingError(error instanceof Error ? error.message : "Could not finish transcription.");
      }
    } finally {
      if (capture.current === activeCapture) capture.current = null;
      if (mounted.current) setRecordingStatus("idle");
    }
  }

  async function toggleRecording() {
    if (capture.current) {
      await finishRecording(capture.current);
      return;
    }
    if (startRequest.current) return;

    const controller = new AbortController();
    startRequest.current = controller;
    setRecordingStatus("starting");
    setRecordingError("");
    const captureSpeakerAudio = includeSpeakerLabels && speakerLabels.query.data?.enabled &&
      !speakerLabels.pending;
    setIncludeSpeakerLabels(false);
    if (captureSpeakerAudio) speakerLabels.setCaptureError("");

    try {
      const activeCapture = await startMeetingCapture(meetingId, controller.signal, {
        onTranscript(text) {
          if (mounted.current) {
            setTranscript((previous) => previous ? `${previous}\n${text}` : text);
          }
        },
        onFailure(error) {
          if (mounted.current) setRecordingError(error.message);
          if (capture.current) void finishRecording(capture.current);
        },
        speakerAudio: captureSpeakerAudio ? {
          onAudio(recordingId, audio) {
            if (mounted.current) void speakerLabels.sendAudio(recordingId, audio);
          },
          onError(message) {
            if (mounted.current) speakerLabels.setCaptureError(message);
          },
        } : undefined,
      });

      if (!mounted.current || controller.signal.aborted) {
        await activeCapture.stop();
        return;
      }

      capture.current = activeCapture;
      setMeetingLength(0);
      setRecordingStatus("recording");
    } catch (error) {
      if (mounted.current) {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setRecordingError("Allow microphone access in your browser to start recording.");
        } else {
          setRecordingError(error instanceof Error ? error.message : "Could not start recording.");
        }
        setRecordingStatus("idle");
      }
    } finally {
      if (startRequest.current === controller) startRequest.current = null;
    }
  }

  function submitQuestion(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!canAsk || !text) return;

    clearError();
    setQuestionError("");
    setInput("");
    void sendMessage({ text }, { body: { meetingId } }).catch(() => {
      setQuestionError("Could not send the question. Please try again.");
    });
  }

  const recordingLabel = {
    idle: "Start recording",
    starting: "Connecting to microphone…",
    recording: "Recording…",
    finishing: "Finishing transcription…",
  }[recordingStatus];

  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center gap-4 py-4">
      <section className="w-full max-w-md">
        <div className="relative flex h-10 items-center gap-2 rounded-full border bg-background px-4">
          <span className="text-sm" role="status">{recordingLabel}</span>
          <span className="font-semibold">{formatTime(meetingLength)}</span>
          <Button
            type="button"
            className="absolute right-2 h-9 w-9 rounded-full"
            variant="ghost"
            aria-label={recording ? "Stop recording" : "Start recording"}
            disabled={recordingStatus === "starting" || recordingStatus === "finishing"}
            onClick={() => void toggleRecording()}
          >
            {recording ? <StopCircleIcon className="text-red-500" /> : <PlayIcon />}
          </Button>
        </div>
        {recordingError && (
          <p className="mt-2 px-2 text-sm text-destructive" role="alert">{recordingError}</p>
        )}
        {speakerLabels.query.data?.enabled && recordingStatus === "idle" && (
          <label className="mt-2 flex items-start gap-2 px-2 text-sm">
            <input
              className="mt-1"
              type="checkbox"
              checked={includeSpeakerLabels}
              disabled={Boolean(speakerLabels.pending)}
              onChange={(event) => setIncludeSpeakerLabels(event.target.checked)}
            />
            <span>
              Add speaker labels
              <span className="block text-xs text-muted-foreground">
                Sends a copy of this recording to pyannoteAI after you stop.
              </span>
            </span>
          </label>
        )}
      </section>

      {transcript && (
        <details className="w-full max-w-4xl rounded-lg border px-4 py-2 text-sm">
          <summary className="cursor-pointer font-medium">Meeting transcript</summary>
          <p className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap">{transcript}</p>
        </details>
      )}
      <SpeakerLabels feature={speakerLabels} />

      <div className="w-full max-w-4xl flex-1 overflow-y-auto px-4 py-2">
        {messages.length === 0 && !asking ? (
          <div className="flex h-full min-h-24 flex-col items-center justify-center text-muted-foreground">
            <p className="mb-2 text-lg font-medium">Ready to help with your meeting</p>
            <p className="text-center text-sm">
              {canAsk ? "Ask a question about your meeting." : "Start recording to create a transcript."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <div key={message.id} className={`flex gap-4 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser && (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-border">
                      <BotIcon aria-label="Meeting assistant" className="size-4" />
                    </div>
                  )}
                  <div className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 ${isUser ? "bg-primary text-primary-foreground" : "border bg-background shadow-sm"}`}>
                    {message.parts.map((part, index) =>
                      part.type === "text" ? <span key={index}>{part.text}</span> : null
                    )}
                  </div>
                  {isUser && (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      {userImage ? (
                        <Image src={userImage} alt={userName} width={32} height={32} className="rounded-full" />
                      ) : (
                        <UserIcon aria-label={userName} className="size-4" />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {status === "submitted" && <AIWaitingIndicator />}
            <div ref={messagesEnd} />
          </div>
        )}
      </div>

      <form onSubmit={submitQuestion} className="w-full max-w-4xl rounded-2xl border bg-background p-3 shadow-sm">
        {(error || questionError) && (
          <p className="mb-2 text-sm text-destructive" role="alert">
            {questionError || "Could not answer this question. Please try again."}
          </p>
        )}
        <div className="flex items-center gap-2">
          <textarea
            aria-label="Question about the meeting"
            placeholder="Ask a question about the meeting…"
            className="h-12 min-w-0 flex-1 resize-none bg-transparent text-sm outline-none"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            maxLength={questionLimit}
            disabled={!canAsk}
          />
          <Button type="submit" aria-label="Send question" disabled={!canAsk || !input.trim()}>
            <SendIcon className="size-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{questionLimit - input.length} characters remaining</p>
      </form>
    </div>
  );
}

export default Meeting;
