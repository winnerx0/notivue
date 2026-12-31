import { LoaderCircle, Sparkles } from "lucide-react";

export default function AIWaitingIndicator() {
  return (
    <div role="status" className="flex items-start gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Sparkles aria-hidden="true" className="size-4" />
      </span>
      <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border bg-background px-3.5 py-2.5 text-sm text-muted-foreground">
        <LoaderCircle aria-hidden="true" className="size-4 text-primary motion-safe:animate-spin" />
        Preparing an answer…
      </div>
    </div>
  );
}
