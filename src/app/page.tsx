"use client";

import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  ArrowRight,
  AudioLines,
  FileText,
  MessageCircle,
  Mic,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Mic,
    title: "Record in your browser",
    description: "Start a meeting in Notivue and capture the conversation from your microphone.",
  },
  {
    icon: FileText,
    title: "Follow the live transcript",
    description: "Watch the conversation turn into text as people speak. Reopen the transcript anytime.",
  },
  {
    icon: MessageCircle,
    title: "Ask about the meeting",
    description: "Find a decision, pull out action items, or ask a follow-up using the saved transcript.",
  },
];

const waveform = [15, 23, 35, 19, 31, 43, 23, 13, 25, 39, 49, 33, 20, 28, 42, 30, 17, 24, 37, 29, 13, 22, 34, 19, 26, 14];

function MeetingPreview() {
  return (
    <figure className="relative isolate rounded-[1.9rem] border border-primary/15 bg-primary/[0.055] p-3 sm:p-5">
      <figcaption className="sr-only">Example meeting in Notivue</figcaption>
      <div aria-hidden="true" className="absolute inset-0 -z-10 rounded-[inherit] bg-[radial-gradient(ellipse_at_top_right,var(--color-primary),transparent_68%)] opacity-[0.075]" />
      <div className="overflow-hidden rounded-[1.25rem] border bg-card shadow-[0_20px_50px_-30px_rgb(42_22_13/0.4)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Example meeting</p>
            <p className="mt-1 text-lg font-semibold tracking-tight">Weekly team sync</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 rounded-full bg-current" />
            Recording
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          <div className="rounded-2xl border bg-background px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-medium">
                <AudioLines aria-hidden="true" className="size-4 text-primary" /> Live transcript
              </span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">04:38</span>
            </div>
            <div aria-hidden="true" className="my-3 flex h-12 items-center gap-[3px] overflow-hidden sm:gap-1">
              {waveform.map((height, index) => (
                <span
                  key={index}
                  style={{ height: `${height}px` }}
                  className="min-w-0 flex-1 rounded-full bg-primary/45 nth-[4n]:bg-primary/90"
                />
              ))}
            </div>
            <p className="border-t pt-3 text-sm leading-relaxed text-muted-foreground">
              We’re keeping Friday’s launch. Maya will share the final checklist on Thursday.
            </p>
          </div>
          <div className="rounded-2xl border bg-muted/55 px-4 py-3.5 text-sm">
            <p className="font-medium">What did we decide about launch?</p>
            <div className="mt-2 flex gap-2 leading-relaxed text-muted-foreground">
              <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>The launch stays on Friday. Maya will send the checklist on Thursday.</p>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export default function HomePage() {
  const { data: session } = authClient.useSession();

  return (
    <>
      <Header publicView />
      <main>
        <section className="mx-auto grid max-w-[76rem] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:py-24">
          <div>
            <h1 className="max-w-[15ch] text-[clamp(2.75rem,6.5vw,5rem)] leading-[1.02] font-semibold tracking-[-0.07em] text-balance">
              Stay in the <span className="text-primary">conversation.</span>
            </h1>
            <p className="mt-6 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Record meetings, follow the live transcript, and ask questions about decisions and next steps.
            </p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-xl px-5 text-sm">
              <Link href={session ? "/dashboard" : "/register"}>
                {session ? "Open your meetings" : "Create an account"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          </div>
          <MeetingPreview />
        </section>

        <section id="how-it-works" className="scroll-mt-24 border-y bg-card/55">
          <div className="mx-auto max-w-[76rem] px-5 py-12 sm:px-8 sm:py-16">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How Notivue works</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
              {features.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-2xl border bg-card p-5 sm:p-6">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-[19px]" />
                  </span>
                  <h3 className="mt-4 font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
