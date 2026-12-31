import { LoaderCircle } from "lucide-react";

export default function Loading({ label = "Loading workspace" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-28 items-center justify-center gap-2.5 px-4 py-6 text-sm text-muted-foreground">
      <LoaderCircle aria-hidden="true" className="size-4 text-primary motion-safe:animate-spin" />
      {label}
    </div>
  );
}
