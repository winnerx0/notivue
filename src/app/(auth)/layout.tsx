import Header from "@/components/header";
import { AudioLines, FileText } from "lucide-react";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header showAccount={false} />
      <main className="page-rail grid min-h-[calc(100dvh-4.25rem)] items-center gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <aside aria-label="About Notivue" className="studio-scene hidden min-h-[30rem] flex-col justify-between rounded-2xl border border-[#304052] p-8 text-white lg:flex xl:p-10">
          <p className="max-w-[13ch] text-4xl leading-tight text-balance font-semibold tracking-[-0.05em] xl:text-5xl">
            Keep the conversation.
          </p>
          <div className="max-w-sm rounded-xl border border-white/30 bg-[#152439]/90 p-4 shadow-xl">
            <p className="flex items-center gap-2 text-sm font-medium">
              <AudioLines aria-hidden="true" className="size-5 text-[#ff9a77]" /> Capture the discussion
            </p>
            <p className="mt-3 flex items-center gap-2 border-t border-white/20 pt-3 text-sm text-white/85">
              <FileText aria-hidden="true" className="size-4 shrink-0" /> Revisit decisions in your saved transcript.
            </p>
          </div>
        </aside>
        <div className="min-w-0">
          {children}
        </div>
      </main>
    </>
  );
}
