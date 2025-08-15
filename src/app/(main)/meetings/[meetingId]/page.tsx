import Meeting from "@/components/meeting";

export default async function page({ params }: { params: Promise<{ meetingId: string }> }) {

  const param = await params
  return (
    <div className="container mx-auto h-[calc(100dvh-64px)] px-4">
      <Meeting meetingId={param.meetingId} />
    </div>
  );
}
