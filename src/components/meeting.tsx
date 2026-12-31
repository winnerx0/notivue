"use client";

import { ArrowUp, AudioLines, FileText, MessageCircle, Mic, Sparkles, Square, User } from "lucide-react";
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
    return <Loading label="Loading your meeting" />;
  }

  if (history.data === undefined || transcript.data === undefined || !session) {
    return (
      <div role="alert" className="workspace-panel mx-auto max-w-md px-5 py-8 text-center">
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
  const [meetingLength, setMeetingLength] = useState(0);
  const [transcript, setTranscript] = useState(initialTranscript);
  const [input, setInput] = useState("");
  const [questionError, setQuestionError] = useState("");
  const capture = useRef<MeetingCapture | null>(null);
  const startRequest = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const chatScroll = useRef<HTMLDivElement>(null);
  const transcriptScroll = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, clearError } = useChat({
    id: meetingId,
    messages: initialMessages,
  });

  const asking = status === "submitted" || status === "streaming";
  const canAsk = Boolean(transcript.trim()) && !asking;
  const recording = recordingStatus === "recording";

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
    if (recordingStatus !== "recording" && recordingStatus !== "finishing") return;

    function confirmLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", confirmLeaving);
    return () => window.removeEventListener("beforeunload", confirmLeaving);
  }, [recordingStatus]);

  useEffect(() => {
    const scroller = chatScroll.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const scroller = transcriptScroll.current;
    if (recording && scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 160) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [recording, transcript]);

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
    idle: "Ready to record",
    starting: "Connecting to microphone…",
    recording: "Recording",
    finishing: "Finishing transcription…",
  }[recordingStatus];
  const recordingAction = {
    idle: "Start recording",
    starting: "Connecting…",
    recording: "Stop recording",
    finishing: "Finishing…",
  }[recordingStatus];

  return (
    <div className="grid gap-3 lg:h-[max(32rem,calc(100dvh-13rem))] lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
      <div className="flex min-h-0 min-w-0 flex-col gap-3">
        <section aria-labelledby="recording-heading" className="relative isolate flex shrink-0 flex-col gap-4 overflow-hidden rounded-xl border border-[#343e45] bg-[#1d252b] p-4 text-[#f5f4ed] sm:p-5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.18)_0.7px,transparent_0.7px)] [background-size:9px_9px] [mask-image:linear-gradient(270deg,black,transparent_65%)]" />
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-md border border-white/20 bg-white/5 text-[#ff9a77]">
              <Mic aria-hidden="true" className="size-[19px]" />
            </span>
            <div className="min-w-0">
              <h2 id="recording-heading" className="font-semibold tracking-tight">Recording</h2>
              <p role="status" className="mt-0.5 flex items-center gap-1.5 text-sm text-[#b7c3c9]">
                {recording && <span className="size-2 shrink-0 rounded-full bg-[#ff9a77] motion-safe:animate-pulse" />}
                {recordingLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
            <span className="font-mono text-[1.65rem] tracking-tight tabular-nums" aria-label="Recording duration">
              {formatTime(meetingLength)}
            </span>
            <Button
              type="button"
              className={`h-11 rounded-lg ${recording ? "border-white/25 bg-[#1d252b] text-[#f5f4ed] hover:bg-[#28343d] hover:text-white dark:border-white/25 dark:bg-[#1d252b] dark:hover:bg-[#28343d]" : "bg-[#ff9a77] text-[#2b150f] hover:bg-[#ffad90]"}`}
              variant={recording ? "outline" : "default"}
              disabled={recordingStatus === "starting" || recordingStatus === "finishing"}
              onClick={() => void toggleRecording()}
            >
              {recording ? <Square aria-hidden="true" className="size-4 fill-current text-[#ff9a77]" /> : <Mic aria-hidden="true" className="size-4" />}
              {recordingAction}
            </Button>
          </div>

          {recordingError && <p role="alert" className="rounded-md border border-[#ffa296]/25 bg-[#7b2c24]/30 px-3 py-2 text-sm text-[#ffb3ab]">{recordingError}</p>}
        </section>

        <section aria-labelledby="transcript-heading" className="workspace-panel flex min-h-40 min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center gap-2.5 border-b px-4 py-3.5 sm:px-5">
            <FileText aria-hidden="true" className="size-[18px] text-primary" />
            <h2 id="transcript-heading" className="font-semibold tracking-tight">Transcript</h2>
            {recording && <span className="ml-auto text-xs font-medium text-primary">Live</span>}
          </div>
          {transcript ? (
            <div ref={transcriptScroll} className="max-h-72 min-h-0 overflow-y-auto px-4 py-4 sm:px-5 lg:max-h-none">
              <div className="space-y-3 text-sm leading-relaxed wrap-break-word">
                {transcript.split("\n").filter(Boolean).map((line, index) => <p key={index}>{line}</p>)}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center gap-2.5 px-4 py-5 text-sm text-muted-foreground sm:px-5">
              <AudioLines aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <p>{recording ? "Listening for speech…" : "Your transcript will appear here as you speak."}</p>
            </div>
          )}
        </section>
      </div>

      <section aria-labelledby="chat-heading" className="workspace-panel flex min-h-0 min-w-0 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center gap-2.5 border-b px-4 py-3.5 sm:px-5">
          <MessageCircle aria-hidden="true" className="size-[18px] text-primary" />
          <h2 id="chat-heading" className="font-semibold tracking-tight">Meeting Q&A</h2>
        </div>
        <div ref={chatScroll} className="min-h-44 flex-1 overflow-y-auto px-4 py-4 max-lg:max-h-[26rem] sm:px-5">
          {messages.length === 0 && !asking ? (
            <div className="flex h-full min-h-40 flex-col items-center justify-center px-2 py-4 text-center">
              <span className="grid size-11 place-items-center rounded-md border bg-background text-primary">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 font-semibold tracking-tight">Ask about your meeting</p>
              <p className="mt-1 max-w-64 text-sm leading-relaxed text-muted-foreground">
                {canAsk ? "Ask about a decision, an action item, or a detail from the discussion." : "Start recording to create a transcript for your questions."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => {
                const isUser = message.role === "user";
                return (
                  <div key={message.id} className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
                    {!isUser && (
                      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                        <Sparkles aria-label="Meeting assistant" className="size-4" />
                      </span>
                    )}
                    <div className={`min-w-0 max-w-[84%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word ${isUser ? "rounded-tr-sm bg-[#e8edf5] text-[#223349] dark:bg-[#263747] dark:text-[#edf2f8]" : "rounded-tl-sm border bg-background"}`}>
                      {message.parts.map((part, index) =>
                        part.type === "text" ? <span key={index}>{part.text}</span> : null
                      )}
                    </div>
                    {isUser && (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                        {userImage ? (
                          <Image src={userImage} alt={userName} width={32} height={32} className="size-8 rounded-full object-cover" />
                        ) : (
                          <User aria-label={userName} className="size-4" />
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
              {status === "submitted" && <AIWaitingIndicator />}
            </div>
          )}
        </div>

        <form onSubmit={submitQuestion} className="shrink-0 space-y-2 border-t bg-background/55 p-3 sm:p-4">
          {(error || questionError) && (
            <p className="text-sm text-destructive" role="alert">
              {questionError || "Could not answer this question. Please try again."}
            </p>
          )}
          <div className="flex items-end gap-2 rounded-lg border bg-card px-2.5 py-2 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
            <textarea
              aria-label="Question about the meeting"
              placeholder={canAsk ? "Ask a question about the meeting…" : asking ? "Preparing an answer…" : "Record a transcript to ask a question"}
              className="min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2 text-sm leading-5 outline-none placeholder:text-muted-foreground"
              rows={2}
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
            <Button type="submit" size="icon" className="size-11 rounded-lg" aria-label="Send question" disabled={!canAsk || !input.trim()}>
              <ArrowUp aria-hidden="true" className="size-4" />
            </Button>
          </div>
          {input.length > 0 && (
            <p className="text-right text-xs tabular-nums text-muted-foreground">{input.length}/{questionLimit}</p>
          )}
        </form>
      </section>
    </div>
  );
}

export default Meeting;
