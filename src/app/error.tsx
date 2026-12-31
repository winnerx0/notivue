"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PageError({ reset }: { reset: () => void }) {
  return (
    <div className="page-rail flex min-h-[55dvh] items-center justify-center py-8">
      <section className="workspace-panel w-full max-w-md p-6 sm:p-8">
        <AlertCircle aria-hidden="true" className="size-6 text-destructive" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Could not load this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">Try loading the page again.</p>
        <Button className="mt-5" onClick={reset}>Try again</Button>
      </section>
    </div>
  );
}
