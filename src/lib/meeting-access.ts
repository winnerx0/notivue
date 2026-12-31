import "server-only";

import { db } from "@/db";
import { meeting } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

export const meetingIdSchema = z.uuid();

export function ownedMeeting(meetingId: string, userId: string) {
  return and(eq(meeting.id, meetingId), eq(meeting.userId, userId));
}

export function findOwnedMeeting(meetingId: string, userId: string) {
  return db.query.meeting.findFirst({ where: ownedMeeting(meetingId, userId) });
}
