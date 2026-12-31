"use client";

import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { ArrowDown, ArrowRight, AudioLines, FileText, MessageSquare, Mic, Sparkles } from "lucide-react";
import Link from "next/link";

const workflow = [
  { icon: Mic, title: "Capture the conversation", description: "Record directly in your browser. Give each meeting a name you’ll recognize later." },
  { icon: FileText, title: "Follow the transcript", description: "See what was said as the meeting happens. Reopen the saved text whenever you need it." },
  { icon: MessageSquare, title: "Find the answer", description: "Ask what was decided, who took an action item, or what the team discussed." },
];

const example = [
  "The release is still on for Friday.",
  "Maya will send the checklist on Thursday.",
  "Kris will share the release notes with support.",
];

function MeetingPreview() {
  return (
    <figure className="studio-scene relative isolate overflow-hidden rounded-2xl border border-[#304052] px-4 py-6 sm:px-8 sm:py-11 lg:px-12">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.15)_0.7px,transparent_0.7px)] [background-size:9px_9px] [mask-image:linear-gradient(120deg,black,transparent_65%)]" />
      <figcaption className="mb-3 flex items-center gap-2 text-xs font-medium text-white/90">
        <span className="size-1.5 rounded-full bg-[#ff9a77]" /> Example meeting
      </figcaption>
      <div className="grid gap-3 md:grid-cols-[1.12fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-white/25 bg-card/97 text-card-foreground shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Live transcript</p>
              <p className="mt-0.5 font-semibold tracking-tight">Release planning</p>
            </div>
            <p className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1.5 font-mono text-xs text-primary">
              <AudioLines aria-hidden="true" className="size-3.5" /> 00:48
            </p>
          </div>
          <div className="divide-y px-4 py-1 sm:px-5">
            {example.map((text) => (
              <p className="py-3 text-sm leading-relaxed" key={text}>{text}</p>
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/25 bg-card/97 text-card-foreground shadow-xl">
          <div className="flex items-center gap-2 border-b px-4 py-3.5 sm:px-5">
            <Sparkles aria-hidden="true" className="size-4 text-primary" />
            <p className="text-sm font-semibold">Meeting Q&A</p>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4 sm:px-5">
            <p className="self-end rounded-xl rounded-tr-sm bg-[#e8edf5] px-3 py-2 text-sm text-[#223349] dark:bg-[#263747] dark:text-[#edf2f8]">
              What’s due before launch?
            </p>
            <p className="max-w-[34ch] rounded-xl rounded-tl-sm border bg-background px-3 py-2 text-sm leading-relaxed">
              Maya is sharing the checklist Thursday. Kris is sending release notes to support.
            </p>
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
      <Header />
      <main>
        <section className="page-rail">
          <div className="mx-auto max-w-4xl py-11 text-center sm:py-15 lg:py-18">
            <h1 className="text-[clamp(2.55rem,7vw,5.15rem)] leading-[0.99] font-semibold tracking-[-0.073em] text-balance">
              Remember what <span className="text-primary">matters.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-[43ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Record the conversation, follow the live transcript, and find answers when you need them.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Button asChild size="lg" className="h-11 rounded-lg">
                <Link href={session ? "/dashboard" : "/register"}>
                  {session ? "Open your meetings" : "Create an account"}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 rounded-lg">
                <Link href="#how-it-works">
                  See how it works <ArrowDown aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
          <MeetingPreview />
        </section>

        <section id="how-it-works" className="mt-12 scroll-mt-6 border-y border-[#373c3f] bg-[#181b1e] text-[#f5f4ed] sm:mt-18">
          <div className="page-rail py-11 sm:py-15">
            <h2 className="max-w-[18ch] text-3xl font-semibold tracking-[-0.045em] text-balance sm:text-4xl">From recording to answers.</h2>
            <div className="mt-7 grid border-y border-white/15 sm:grid-cols-3 sm:divide-x sm:divide-white/15">
              {workflow.map(({ icon: Icon, title, description }) => (
                <article key={title} className="border-b border-white/15 py-5 last:border-b-0 sm:border-b-0 sm:px-6 sm:py-7 sm:first:pl-0">
                  <Icon aria-hidden="true" className="size-5 text-[#ff9a77]" />
                  <h3 className="mt-3 font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-[#b8bebc]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
