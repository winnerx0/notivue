"use client";

import React, { useEffect } from "react";
import { Button } from "./ui/button";
import { useRouter } from "next/navigation";
import { v4 as uuid } from "uuid";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/utils/trpc";
import { authClient } from "@/lib/auth-client";
import Loading from "./loading";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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

const Dashboard = () => {
  const router = useRouter();

  const { data, refetch, isLoading } = trpc.getMeetings.useQuery();

  const meetingId = uuid();

  const { mutate: createMeeting } = trpc.createMeeting.useMutation({
    onMutate: () => {
      router.push(`/meetings/${meetingId}`);
    },
    onSuccess: (e) => {
      console.log(e.message);
    },
  });

  // Add delete mutation
  const { mutate: deleteMeeting, isPending: isDeleting } =
    trpc.deleteMeeting.useMutation({
      onSuccess: () => {
        // Refetch meetings after successful deletion
        refetch();
      },
      onError: (error) => {
        console.error("Failed to delete meeting:", error);
      },
    });

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!session && !isPending) {
      router.push("/login");
    }
  }, [session, isPending]);

  const handleDeleteMeeting = (meetingId: string, e: React.MouseEvent) => {
    // Prevent card navigation
    e.stopPropagation();
    deleteMeeting({ meetingId });
  };

  return (
    <div className="flex flex-col w-full h-[calc(100dvh-120px)]">
      <div className="flex items-center justify-between mb-4">
        <Button
          onClick={() =>
            createMeeting({
              id: meetingId,
              name: "meeting1",
              user: session?.user!.email!,
            })
          }
          className="flex items-center justify-between"
        >
          <PlusIcon />
          <p>Create Meeting</p>
        </Button>
      </div>
      <div className="flex flex-col gap-4 h-full">
        <h2 className="font-semibold text-xl">Previous Meetings</h2>
        <>
          {isPending && isLoading ? (
            <Loading />
          ) : data && data.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4">
              <h1 className="text-xl font-semibold">No Meetings Created</h1>
              <Ghost size={40} className="text-7xl text-border" />
            </div>
          ) : (
            <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {data &&
                data.map((m) => (
                  <Card
                    key={m.meeting.id}
                    onClick={() => router.push(`/meetings/${m.meeting.id}`)}
                  >
                    <CardHeader>
                      <CardTitle>{m.meeting.name}</CardTitle>
                      <CardAction>
                        {m.transcript.content.split(" ").length} words
                      </CardAction>
                    </CardHeader>
                    <CardFooter className="flex items-center justify-between">
                      <p>
                        {formatRelative(
                          new Date(m.meeting.createdAt),
                          new Date()
                        )}
                      </p>
                      <div
                        className="flex gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ChevronRight size={20} />

                        <AlertDialog>
                          <AlertDialogTrigger
                            onClick={(e) => e.stopPropagation()}
                            disabled={isDeleting}
                          >
                            <TrashIcon
                              size={20}
                              className={`text-destructive ${
                                isDeleting ? "opacity-50" : ""
                              }`}
                            />
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Are you absolutely sure?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will
                                permanently delete the meeting "{m.meeting.name}
                                " and remove all its data from our servers.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={(e) =>
                                  handleDeleteMeeting(m.meeting.id, e)
                                }
                                disabled={isDeleting}
                                className="bg-destructive text-white hover:bg-destructive/90"
                              >
                                {isDeleting ? "Deleting..." : "Delete Meeting"}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
            </section>
          )}
        </>
      </div>
    </div>
  );
};

export default Dashboard;
