import Meeting from "@/components/meeting";
import { findOwnedMeeting, meetingIdSchema } from "@/lib/meeting-access";
import { getServerSession } from "@/lib/server-session";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function MeetingPage({ params }: { params: Promise<{ meetingId: string }> }) {
  const session = await getServerSession();
  if (!session) redirect("/login");

  const { meetingId } = await params;
  if (!meetingIdSchema.safeParse(meetingId).success) notFound();

  const meeting = await findOwnedMeeting(meetingId, session.user.id);
  if (!meeting) notFound();

  return (
    <div className="space-y-5 py-6 sm:space-y-6 sm:py-8">
      <div>
        <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="size-4" /> All meetings
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] wrap-anywhere sm:text-4xl">{meeting.name}</h1>
      </div>
      <Meeting key={meetingId} meetingId={meetingId} />
    </div>
  );
}
