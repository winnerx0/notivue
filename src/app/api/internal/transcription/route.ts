import { timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { meeting, transcript, transcriptionSegment } from "@/db/schema";
import { auth } from "@/lib/auth";
import { findOwnedMeeting, meetingIdSchema, ownedMeeting } from "@/lib/meeting-access";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

const requestSchema = z.object({
  meetingId: meetingIdSchema,
  segmentId: z.uuid().optional(),
  transcription: z.string().max(30_000).optional(),
});

export async function POST(req: Request) {
  const serverSecret = process.env.BETTER_AUTH_SECRET;
  const receivedSecret = req.headers.get("X-Notivue-Internal-Secret");
  if (!serverSecret || !receivedSecret || !matchingSecret(serverSecret, receivedSecret)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const request = requestSchema.safeParse(await req.json().catch(() => null));
  if (!request.success) {
    return Response.json({ error: "Invalid transcription request" }, { status: 400 });
  }

  const { meetingId, segmentId, transcription } = request.data;
  const userId = session.user.id;
  if (!segmentId) {
    if (transcription !== undefined) {
      return Response.json({ error: "Segment ID required" }, { status: 400 });
    }
    if (!(await findOwnedMeeting(meetingId, userId))) {
      return Response.json({ error: "Meeting not found" }, { status: 404 });
    }
    return Response.json({ existing: false, transcription: "" });
  }

  const segment = and(
    eq(transcriptionSegment.meetingId, meetingId),
    eq(transcriptionSegment.segmentId, segmentId)
  );

  if (transcription === undefined) {
    if (!(await findOwnedMeeting(meetingId, userId))) {
      return Response.json({ error: "Meeting not found" }, { status: 404 });
    }

    const existing = await db.query.transcriptionSegment.findFirst({ where: segment });
    return Response.json({
      existing: Boolean(existing),
      transcription: existing?.content ?? "",
    });
  }

  const saved = await db.transaction(async (tx) => {
    // Serialize appends for this meeting and hold its ownership until the commit.
    const [owner] = await tx.select({ id: meeting.id }).from(meeting)
      .where(ownedMeeting(meetingId, userId)).for("update");
    if (!owner) return null;

    const existing = await tx.query.transcriptionSegment.findFirst({ where: segment });
    if (existing) {
      return { existing: true, transcription: existing.content };
    }

    // Save silent segments too so a resumed client can retry them safely.
    const content = transcription.trim();
    await tx.insert(transcriptionSegment).values({ meetingId, segmentId, content });
    if (content) {
      await tx.insert(transcript).values({ meetingId, content }).onConflictDoUpdate({
        target: transcript.meetingId,
        set: { content: sql`concat_ws(chr(10), nullif(${transcript.content}, ''), excluded.content)` },
      });
    }

    return { existing: false, transcription: content };
  });

  if (!saved) {
    return Response.json({ error: "Meeting not found" }, { status: 404 });
  }
  return Response.json(saved);
}

function matchingSecret(expected: string, actual: string) {
  const expectedBytes = Buffer.from(expected);
  const actualBytes = Buffer.from(actual);
  return expectedBytes.length === actualBytes.length && timingSafeEqual(expectedBytes, actualBytes);
}
