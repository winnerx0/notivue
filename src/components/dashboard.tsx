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

const Dashboard = () => {
  const router = useRouter();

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
        >
          Create Meeting
        </Button>
      </div>
    </div>
  );
};

export default Dashboard;
