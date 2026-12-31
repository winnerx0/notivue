"use client";

import React, { useRef, useState } from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { ArrowUpRight, FileText, Mic, Plus, Trash2 } from "lucide-react";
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
    <section className="space-y-6 py-7 sm:space-y-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Meetings</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Your recordings, transcripts, and meeting questions.
          </p>
        </div>
        <AlertDialog open={createOpen} onOpenChange={setCreateOpen}>
          <AlertDialogTrigger asChild>
            <Button size="lg" className="h-10 rounded-lg">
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

      <section aria-labelledby="history-heading" className="workspace-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 sm:px-6">
          <h2 id="history-heading" className="font-semibold tracking-tight">Meeting history</h2>
          {data && <span className="text-xs tabular-nums text-muted-foreground">{data.length} {data.length === 1 ? "meeting" : "meetings"}</span>}
        </div>
        {isLoading ? (
          <div role="status" aria-label="Loading meetings" className="space-y-2 p-4 sm:p-6">
            {[0, 1, 2].map((index) => <Skeleton key={index} className="h-12 rounded-md" />)}
          </div>
        ) : isError ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 p-5">
            <p className="text-sm text-muted-foreground">Unable to load your meetings.</p>
            <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
          </div>
        ) : !data?.length ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
            <span className="grid size-12 place-items-center rounded-xl border bg-background text-primary">
              <Mic aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">No meetings yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Create a meeting to start recording.</p>
          </div>
        ) : (
          <>
            <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_8.5rem_7.5rem_4rem] gap-3 border-b bg-muted/65 px-6 py-2.5 text-xs font-medium text-muted-foreground md:grid">
              <span>Meeting</span><span>Date created</span><span>Transcript</span>
            </div>
            <ul className="divide-y">
              {data.map(({ meeting, transcript }) => {
                const words = transcript?.content.trim().match(/\S+/g)?.length ?? 0;
                const date = new Date(meeting.createdAt);

                return (
                  <li key={meeting.id} className="group relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-muted/60 focus-within:bg-muted/60 md:grid-cols-[minmax(0,1fr)_8.5rem_7.5rem_4rem] md:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-md border bg-background text-primary">
                        <FileText aria-hidden="true" className="size-4" />
                      </span>
                      <Link href={`/meetings/${meeting.id}`} className="min-w-0 text-sm font-medium wrap-anywhere after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">
                        <span className="line-clamp-2">{meeting.name}</span>
                      </Link>
                    </div>
                    <time dateTime={date.toISOString()} className="col-start-1 row-start-2 ml-12 text-xs text-muted-foreground md:col-start-auto md:row-start-auto md:ml-0 md:text-sm">
                      {format(date, "MMM d, yyyy")}
                    </time>
                    <p className="col-start-1 row-start-3 ml-12 text-xs text-muted-foreground md:col-start-auto md:row-start-auto md:ml-0 md:text-sm">
                      {words > 0 ? `${words.toLocaleString()} ${words === 1 ? "word" : "words"}` : "No transcript"}
                    </p>
                    <div className="col-start-2 row-start-1 flex items-center justify-end md:col-start-auto md:row-start-auto">
                      <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="relative z-10 size-9 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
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
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              {isDeleting ? "Deleting…" : "Delete meeting"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </section>
  );
};

export default Dashboard;
