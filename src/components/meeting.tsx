"use client";
import {
  SendIcon,
  StopCircleIcon,
  PlayIcon,
  BotIcon,
  UserIcon,
  Send,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { producer } from "../../queue";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";
import Loading from "./loading";
import type { Message } from "@/db/schema";
import clsx from "clsx";
import AIWaitingIndicator from "./ai-waiting-indicator";

const Meeting = ({ meetingId }: { meetingId: string }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [meetingLength, setMeetingLength] = useState(0);
  const [input, setInput] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isAIResponding, setIsAIResponsding] = useState<boolean>(false);

  const { messages, sendMessage, status } = useChat();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [length, setLength] = useState<number>(300);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: session, isPending } = authClient.useSession();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  let transcriptionQueue: Blob[] = [];
  let isProcessing = false;

  // queue to process and finialize requests before the next request can process
  const processQueue = async () => {
    if (isProcessing || transcriptionQueue.length === 0) return;

    isProcessing = true;
    const blob = transcriptionQueue.shift()!;

    try {
      const fd = new FormData();
      fd.append("meetingAudio", blob);
      fd.append("meetingId", meetingId);
      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: fd,
      });
      const msg = await res.json();
      if (!res.ok) throw new Error(msg);
      const { message } = msg;

      console.log(msg);
    } catch (error) {
      console.error("Error transcribing audio:", error);
    } finally {
      isProcessing = false;
      // Process next item in queue
      processQueue();
    }
  };

  console.log("status ", status);

  const { mutate: sendTranscription, isPending: isTranscribing } = useMutation({
    mutationKey: ["transcribe"],
    mutationFn: async (blob: Blob) => {
      transcriptionQueue.push(blob);
      processQueue();
    },
  });

  useEffect(() => {
    let interval: NodeJS.Timeout | number;

    if (isRecording) {
      interval = setInterval(() => {
        if (mediaRecorderRef.current) {
          mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            sendTranscription(blob);
            chunksRef.current = [];
          };
          mediaRecorderRef.current?.stop();
          console.log(audioBlob);
          mediaRecorderRef.current.start();
        }
      }, 20000);
    }

    return () => clearInterval(interval);
  }, [isRecording]);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | number;
    if (isRecording) {
      interval = setInterval(() => {
        setMeetingLength((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Start/Stop Recording
  const handleToggleRecording = async () => {
    if (!isRecording) {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
        setAudioBlob(new Blob(chunksRef.current, { type: "audio/webm" }));
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        sendTranscription(blob);
        chunksRef.current = [];
      };

      mediaRecorder.start();
      setMeetingLength(0);
      setIsRecording(true);
    } else {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    }
  };

  // Send question to AI
  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(chunksRef.current);
    sendMessage({ text: input }, { body: { meetingId } });
    setIsAIResponsding(true);
    setInput("");
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const {
    data: msgs,
    isLoading,
    error,
  } = trpc.getMessages.useQuery(meetingId, {
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    refetchOnMount: false,
  });

  if (isLoading || isPending) {
    return <Loading />;
  }

  console.log(
    msgs!.sort(
      (a, b) =>
        new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    )
  );
  return (
    <div className="w-full flex flex-col items-center gap-4 h-full py-4 relative">
      {/* Recording Controls */}
      <div className="border w-full max-w-md h-10 rounded-full flex items-center py-2 px-4 relative bg-background">
        <section className="flex gap-2 items-center justify-center text-primary">
          <span className="text-sm">
            {!isRecording ? "Start Recording" : "Recording..."}
          </span>
          <p className="font-semibold">{formatTime(meetingLength)}</p>
        </section>
        <Button
          className="absolute right-2 w-10 h-10 rounded-full"
          variant="ghost"
          onClick={handleToggleRecording}
        >
          {isRecording ? (
            <StopCircleIcon className="text-red-500" />
          ) : (
            <PlayIcon className="text-primary" />
          )}
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto w-full max-w-4xl">
        <div className="max-w-4xl mx-auto p-4">
          {[...msgs!, ...messages].length === 0 && !isAIResponding ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <p className="text-lg font-medium mb-2">
                Ready to help with your meeting
              </p>
              <p className="text-sm text-center">
                Start recording and ask questions about your meeting content
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <>
                {msgs ? (
                  msgs
                    .sort(
                      (a, b) =>
                        new Date(a.createdAt!).getTime() -
                        new Date(b.createdAt!).getTime()
                    )
                    .map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-4 ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {msg.role === "ai" && (
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-border rounded-full flex items-center justify-center">
                              <BotIcon className="w-4 h-4 text-primary" />
                            </div>
                          </div>
                        )}
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                            msg.role === "user"
                              ? "bg-primary text-white ml-auto"
                              : "bg-background border shadow-sm"
                          }`}
                        >
                          <div className="whitespace-pre-wrap leading-relaxed">
                            <span
                              dangerouslySetInnerHTML={{ __html: msg.content }}
                            />
                          </div>
                        </div>

                        {msg.role === "user" && (
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                              <Image
                                className="rounded-full size-8"
                                src={session!.user.image ?? ""}
                                alt={session!.user.name!}
                                width={100}
                                height={100}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                ) : (
                  <></>
                )}
              </>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-4 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-border rounded-full flex items-center justify-center">
                        <BotIcon className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                  )}

                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-primary text-white ml-auto"
                        : "bg-background border shadow-sm"
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {msg.parts
                        .filter((p) => p.type === "text")
                        .map((p, i) => (
                          <span
                            key={i}
                            dangerouslySetInnerHTML={{ __html: p.text }}
                          />
                        ))}
                    </div>
                  </div>

                  {msg.role === "user" && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <Image
                          className="rounded-full size-8"
                          src={session!.user.image ?? ""}
                          alt={session!.user.name!}
                          width={100}
                          height={100}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* AI Waiting Indicator */}
              {isAIResponding &&
                (status === "submitted") && (
                  <AIWaitingIndicator />
                )}

              <div ref={messagesEndRef} className="mb-30" />
            </div>
          )}
        </div>
      </div>
      {/* Question Form */}
      <form
        onSubmit={handleQuestionSubmit}
        className="absolute bottom-4 flex w-full max-w-4xl min-h-24 shadow-[0_0_15px_5px] rounded-2xl shadow-primary bg-background items-center"
      >
        <div className="flex flex-col items-start w-full h-full bg-inherit px-2 rounded-2xl">
          <textarea
            placeholder="Ask questions about the meeting..."
            className="placeholder:text-sm text-sm w-full resize-none h-12 border-none focus-visible:ring-0 focus-visible:ring-offset-0 mb-6 bg-none outline-none"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setLength(300 - e.target.value.length);
            }}
            onKeyDown={(e) =>
              e.key === "Enter" && !e.shiftKey && handleQuestionSubmit(e)
            }
            maxLength={300}
            disabled={isAIResponding && status === "streaming"}
          />

          <p
            className={clsx(
              length === 0 && "text-destructive",
              "font-extralight absolute bottom-2 left-4 text-[10px]"
            )}
          >
            {length} characters remaining
          </p>
        </div>
        <Button
          className="cursor-pointer mr-4"
          variant="link"
          type="submit"
          disabled={!input || isAIResponding}
        >
          <Send size={60} />
        </Button>
      </form>
    </div>
  );
};

export default Meeting;
