"use client";
import { SendIcon, StopCircleIcon, PlayIcon } from "lucide-react";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useChat } from "@ai-sdk/react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useMutation } from "@tanstack/react-query";
import type { blob } from "stream/consumers";

const Meeting = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [meetingLength, setMeetingLength] = useState(0);
  const [meetingAnalysis, setMeetingAnalysis] = useState("");
  const [input, setInput] = useState("");
  const [chunks, setChunks] = useState<Blob[]>([]);
  const { messages, sendMessage } = useChat();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const chunksRef = useRef<Blob[]>([]);
  /* --- send a single blob to /api/transcribe --- */
  const { mutate: sendTranscription } = useMutation({
    mutationKey: ["transcibe"],
    mutationFn: async (blob: Blob) => {
      const fd = new FormData();
      fd.append("meetingAudio", blob);
      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: fd,
      });
      try {
        const msg = await res.json();
        if (!res.ok) throw new Error(msg);
        const { transcription } = msg;
        if (transcription)
          setMeetingAnalysis((prev) => `${prev} ${transcription}`);
      } catch (e) {
        console.error(e);
      }
    },
  });

  useEffect(() => {
    console.log(meetingLength);
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setMeetingLength((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  /* --- start / stop recording --- */
  const handleToggleRecording = () => {
    setIsRecording((prev) => !prev);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (isRecording) {
        const blob = new Blob(chunks);
        console.log(blob);
        setChunks([]);

        if (mediaRecorderRef.current) {
          mediaRecorderRef.current.onstop = () => {
            console.log("stopped");
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            sendTranscription(blob);
            chunksRef.current = [];
          };
          mediaRecorderRef.current.stop();
          mediaRecorderRef.current.start(10000);
        }
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isRecording, mediaRecorderRef]);

  useEffect(() => {
    if (isRecording) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        if (mediaRecorder) {
          mediaRecorder.ondataavailable = (event) => {
            console.log("chunk is writing");
            setChunks((prev) => [...prev, event.data]);
            chunksRef.current.push(event.data);
          };
          mediaRecorder.start(1000);
        }
      });
    }
  }, [isRecording]);

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingAnalysis.trim()) {
      alert(
        "Please wait for the meeting to be analyzed before asking questions."
      );
      return;
    }
    sendMessage({ text: `<p>${input}</p>` }, { body: { meetingAnalysis } });
    setInput("");
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="w-full flex flex-col items-center gap-4 h-full py-4 relative">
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

      <div className="w-full max-w-2xl p-4 border rounded-lg">
        {messages.length ? (
          messages.map((msg) => (
            <div key={msg.id} className="whitespace-pre-wrap mb-4">
              <span className="font-bold">
                {msg.role === "user" ? "You: " : "AI: "}
              </span>
              {msg.parts
                .filter((p) => p.type === "text")
                .map((p, i) => (
                  <span key={i} dangerouslySetInnerHTML={{ __html: p.text }} />
                ))}
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500">
            {meetingAnalysis
              ? "Analysis complete. Ask a question below."
              : "Start recording to begin."}
          </div>
        )}
      </div>

      <form
        onSubmit={handleQuestionSubmit}
        className="absolute bottom-4 flex w-full max-w-2xl h-20 shadow-[0_0_15px_5px] rounded-2xl shadow-primary bg-background"
      >
        <Textarea
          placeholder="Ask questions about the meeting..."
          className="resize-none h-full rounded-2xl"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!meetingAnalysis}
          onKeyDown={(e) =>
            e.key === "Enter" && !e.shiftKey && handleQuestionSubmit(e)
          }
        />
        <Button
          className="absolute bottom-5 right-4"
          variant="ghost"
          type="submit"
          disabled={!input}
        >
          <SendIcon />
        </Button>
      </form>
    </div>
  );
};

export default Meeting;
