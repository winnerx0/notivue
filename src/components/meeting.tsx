"use client";
import { SendIcon, StopCircleIcon, PlayIcon } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { useMutation } from "@tanstack/react-query";
import { producer } from "../../queue";

const Meeting = ({ meetingId }: { meetingId: string }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [meetingLength, setMeetingLength] = useState(0);
  const [meetingAnalysis, setMeetingAnalysis] = useState("");
  const [input, setInput] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const { messages, sendMessage } = useChat();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Mutation: send audio to /api/transcribe
  const { mutate: sendTranscription, isPending: isTranscribing } = useMutation({
    mutationKey: ["transcribe"],
    mutationFn: async (blob: Blob) => {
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

        const { transcription } = msg;
        setMeetingAnalysis(transcription || "");
      } catch (error) {
        console.error("Error transcribing audio:", error);
      }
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

        // sendTranscription(audioBlob);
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
      // chunksRef.current = [];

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
    // if (!meetingAnalysis.trim()) {
    //   alert("Wait until meeting is analyzed before asking questions.");
    //   return;
    // }
    console.log(chunksRef.current);
    sendMessage(
      { text: input },
      { body: { meetingId } }
    );
    setInput("");
  };

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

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
            {/* {isTranscribing
              ? "Analyzing meeting..."
              : meetingAnalysis
              ? "Analysis complete. Ask a question below."
              : "Start recording to begin."} */}
          </div>
        )}
      </div>

      {/* Question Form */}
      <form
        onSubmit={handleQuestionSubmit}
        className="absolute bottom-4 flex w-full max-w-2xl h-20 shadow-[0_0_15px_5px] rounded-2xl shadow-primary bg-background"
      >
        <Textarea
          placeholder="Ask questions about the meeting..."
          className="resize-none h-full rounded-2xl"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          // disabled={!meetingAnalysis || isTranscribing}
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
