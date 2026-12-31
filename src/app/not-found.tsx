import { ArrowRight, FileQuestion } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page-rail flex min-h-[70dvh] items-center justify-center py-8">
      <section className="workspace-panel w-full max-w-md p-6 sm:p-8">
        <FileQuestion aria-hidden="true" className="size-6 text-primary" />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This page may have moved or been deleted.</p>
        <Button asChild className="mt-6">
          <Link href="/">Back to Notivue <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </Button>
      </section>
    </div>
  );
}
