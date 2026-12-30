"use client";

import React, { useRef, useState } from "react";
import { Button, buttonVariants } from "./ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import Loading from "./loading";
import {
  Card,
  CardAction,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatRelative } from "date-fns";
import { ChevronRight, Ghost, PlusIcon, TrashIcon } from "lucide-react";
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
    <div className="flex flex-col w-full h-[calc(100dvh-120px)]">
      <div className="flex items-center justify-between mb-4">
        <AlertDialog open={createOpen} onOpenChange={setCreateOpen}>
          <AlertDialogTrigger
            className={buttonVariants({
              className: "flex items-center justify-between",
            })}
          >
            {" "}
            <PlusIcon />
            <p>Create Meeting</p>
          </AlertDialogTrigger>
          <AlertDialogContent aria-describedby={undefined}>
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <AlertDialogHeader>
                <AlertDialogTitle>Meeting Title</AlertDialogTitle>
                <Input
                  aria-label="Meeting title"
                  placeholder="Enter meeting title"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={255}
                  required
                />
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isCreating}>Cancel</AlertDialogCancel>
                <Button type="submit" disabled={!name.trim() || isCreating}>
                  {isCreating ? "Creating…" : "Continue"}
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <div className="flex flex-col gap-4 h-full">
        <h2 className="font-semibold text-xl">Previous Meetings</h2>
        <>
          {isLoading ? (
            <Loading />
          ) : isError ? (
            <div role="alert" className="flex items-center gap-3">
              <p>Unable to load your meetings.</p>
              <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
            </div>
          ) : data && data.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4">
              <h1 className="text-xl font-semibold">No Meetings Created</h1>
              <Ghost size={40} className="text-7xl text-border" />
            </div>
          ) : (
            <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {data?.map(({ meeting, transcript }) => {
                const words = transcript?.content.trim().match(/\S+/g)?.length ?? 0;
                return (
                  <Card key={meeting.id} className="relative">
                    <CardHeader>
                      <CardTitle>
                        <Link
                          href={`/meetings/${meeting.id}`}
                          className="after:absolute after:inset-0"
                        >
                          {meeting.name}
                        </Link>
                      </CardTitle>
                      <CardAction>
                        {words > 0 ? `${words} ${words === 1 ? "word" : "words"}` : "No transcript"}
                      </CardAction>
                    </CardHeader>
                    <CardFooter className="flex items-center justify-between">
                      <p>{formatRelative(new Date(meeting.createdAt), new Date())}</p>
                      <div className="flex gap-2">
                        <ChevronRight size={20} />
                        <AlertDialog>
                          <AlertDialogTrigger
                            className="relative z-10"
                            aria-label={`Delete ${meeting.name}`}
                            disabled={isDeleting}
                          >
                            <TrashIcon
                              size={20}
                              className={`text-destructive ${isDeleting ? "opacity-50" : ""}`}
                            />
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this meeting?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete {meeting.name}, its transcript,
                                and its chat history.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMeeting({ meetingId: meeting.id })}
                                disabled={isDeleting}
                                className="bg-destructive text-white hover:bg-destructive/90"
                              >
                                {isDeleting ? "Deleting…" : "Delete Meeting"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardFooter>
                  </Card>
                );
              })}
            </section>
          )}
        </>
      </div>
    </div>
  );
};

export default Dashboard;
