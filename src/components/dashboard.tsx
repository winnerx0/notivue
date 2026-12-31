"use client";

import React, { useRef, useState } from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { ArrowUpRight, CalendarDays, FileText, Mic, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "./ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "./ui/input";
import { toast } from "sonner";

const Dashboard = () => {
  const router = useRouter();

  const [name, setName] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const creating = useRef(false);
  const utilities = trpc.useUtils();
  const { data, isLoading, isError, refetch } = trpc.getMeetings.useQuery();
  const { mutateAsync: createMeeting, isPending: isCreating } = trpc.createMeeting.useMutation();
  const { mutate: deleteMeeting, isPending: isDeleting } = trpc.deleteMeeting.useMutation({
    onSuccess: () => utilities.getMeetings.invalidate(),
    onError: () => toast.error("Unable to delete the meeting. Please try again."),
  });

  const handleCreateMeeting = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = name.trim();
    if (!title || creating.current) return;

    creating.current = true;
    try {
      const { id } = await createMeeting({ name: title });
      setCreateOpen(false);
      setName("");
      void utilities.getMeetings.invalidate();
      router.push(`/meetings/${id}`);
    } catch {
      toast.error("Unable to create the meeting. Please try again.");
    } finally {
      creating.current = false;
    }
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b pb-6 sm:pb-8">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Meetings</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Record a new conversation or pick up where you left off.
          </p>
        </div>
        <AlertDialog open={createOpen} onOpenChange={setCreateOpen}>
          <AlertDialogTrigger asChild>
            <Button size="lg" className="h-11 rounded-xl">
              <Plus aria-hidden="true" className="size-4" />
              New meeting
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <form onSubmit={handleCreateMeeting} className="space-y-5">
              <AlertDialogHeader>
                <AlertDialogTitle>New meeting</AlertDialogTitle>
                <AlertDialogDescription>Give your meeting a name so you can find it later.</AlertDialogDescription>
              </AlertDialogHeader>
              <Input
                aria-label="Meeting title"
                placeholder="e.g. Weekly team sync"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={255}
                className="h-11"
                required
              />
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isCreating}>Cancel</AlertDialogCancel>
                <Button type="submit" disabled={!name.trim() || isCreating}>
                  {isCreating ? "Creating…" : "Create meeting"}
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="mt-7">
        {isLoading ? (
          <div role="status" aria-label="Loading meetings" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => <Skeleton key={index} className="h-40 rounded-2xl" />)}
          </div>
        ) : isError ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">Unable to load your meetings.</p>
            <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
          </div>
        ) : !data?.length ? (
          <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Mic aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">No meetings yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">Create a meeting to start recording and build a transcript.</p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.map(({ meeting, transcript }) => {
              const words = transcript?.content.trim().match(/\S+/g)?.length ?? 0;
              const date = new Date(meeting.createdAt);

              return (
                <li key={meeting.id} className="group relative min-w-0 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/35 focus-within:border-primary/45">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <FileText aria-hidden="true" className="size-[18px]" />
                    </span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="relative z-10 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${meeting.name}`}
                          disabled={isDeleting}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
                          <AlertDialogDescription className="wrap-anywhere">
                            This will permanently delete {meeting.name}, its transcript, and its chat history.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMeeting({ meetingId: meeting.id })}
                            disabled={isDeleting}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            {isDeleting ? "Deleting…" : "Delete meeting"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                  <h2 className="mt-3 wrap-anywhere font-semibold tracking-tight">
                    <Link href={`/meetings/${meeting.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
                      {meeting.name}
                    </Link>
                  </h2>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                    <time dateTime={date.toISOString()} className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-3.5" />
                      {format(date, "MMM d, yyyy")}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{words > 0 ? `${words.toLocaleString()} ${words === 1 ? "word" : "words"}` : "No transcript"}</span>
                    <ArrowUpRight aria-hidden="true" className="ml-auto size-4 transition-colors group-hover:text-primary" />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
