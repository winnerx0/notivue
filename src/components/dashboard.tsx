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
import { formatRelative } from "date-fns"
import { ChevronRight, PlusIcon } from "lucide-react";

const Dashboard = () => {

  const router = useRouter();
  
  const { data } = trpc.getMeetings.useQuery();
  
  const meetingId = uuid();
  
  const { mutate: createMeeting } = trpc.createMeeting.useMutation({
    onMutate: () => {
      router.push(`/meetings/${meetingId}`);
    },
    onSuccess: (e) => {
      console.log(e.message);
    },
  });

  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!session && !isPending) {
      router.push("/login");
    }
  }, [session, isPending]);

  if (isPending) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col w-full">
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
      <div className="flex flex-col gap-4">
        <h2 className="font-bold text-2xl">Previous Meetings</h2>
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
                    {formatRelative(new Date(m.meeting.createdAt), new Date())}
                  </p>
                  <ChevronRight size={20} />
                </CardFooter>
              </Card>
            ))}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
