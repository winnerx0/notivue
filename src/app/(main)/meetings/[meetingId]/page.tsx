import Meeting from "@/components/meeting";
import { findOwnedMeeting, meetingIdSchema } from "@/lib/meeting-access";
import { getServerSession } from "@/lib/server-session";
import { notFound, redirect } from "next/navigation";

export default async function MeetingPage({ params }: { params: Promise<{ meetingId: string }> }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const { meetingId } = await params;
  if (!meetingIdSchema.safeParse(meetingId).success || !(await findOwnedMeeting(meetingId, session.user.id))) {
    notFound();
  }

  return (
    <div className="container mx-auto h-[calc(100dvh-64px)] px-4">
      <Meeting key={meetingId} meetingId={meetingId} />
    </div>
  );
}
