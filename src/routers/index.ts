import { meeting, transcript } from "@/db/schema/meeting";
import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import { z } from "zod";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { findOwnedMeeting, meetingIdSchema, ownedMeeting } from "@/lib/meeting-access";

export const appRouter = router({
  getUser: protectedProcedure.query(({ ctx }) =>
    db.query.user.findFirst({ where: eq(user.id, ctx.session.user.id) })
  ),
  editUserData: protectedProcedure
    .input(z.object({
      username: z.string().trim().min(1).max(255),
      email: z.email().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (input.email !== undefined && input.email !== ctx.session.user.email) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Email changes are unavailable" });
      }
      await db
        .update(user)
        .set({
          name: input.username,
          updatedAt: new Date(),
        })
        .where(eq(user.id, ctx.session.user.id));
    }),
  deleteUser: protectedProcedure.mutation(async ({ ctx }) => {
    await db.delete(user).where(eq(user.id, ctx.session.user.id));
    return "Deleted Successfully";
  }),
  getMeetings: protectedProcedure.query(({ ctx }) =>
    db
      .select()
      .from(meeting)
      .leftJoin(transcript, eq(meeting.id, transcript.meetingId))
      .where(eq(meeting.userId, ctx.session.user.id))
      .orderBy(desc(meeting.createdAt))
  ),
  getMessages: protectedProcedure.input(meetingIdSchema).query(async ({ input, ctx }) => {
    await requireMeeting(input, ctx.session.user.id);
    return db.query.message.findMany({
      where: (message, { eq }) => eq(message.meetingId, input),
      orderBy: (message, { desc }) => desc(message.createdAt),
    });
  }),
  getTranscript: protectedProcedure.input(meetingIdSchema).query(async ({ input, ctx }) => {
    await requireMeeting(input, ctx.session.user.id);
    const result = await db.query.transcript.findFirst({
      columns: { content: true },
      where: eq(transcript.meetingId, input),
    });
    return result?.content ?? null;
  }),
  createMeeting: protectedProcedure
    .input(z.object({
      id: meetingIdSchema.optional(),
      name: z.string().trim().min(1).max(255),
    }))
    .mutation(async ({ input, ctx }) => {
      const [created] = await db.insert(meeting).values({
        id: input.id,
        name: input.name,
        userId: ctx.session.user.id,
      }).returning({ id: meeting.id });
      return { id: created.id, message: "Created successfully" };
    }),
  deleteMeeting: protectedProcedure
    .input(z.object({ meetingId: meetingIdSchema }))
    .mutation(async ({ input, ctx }) => {
      const [deleted] = await db
        .delete(meeting)
        .where(ownedMeeting(input.meetingId, ctx.session.user.id))
        .returning({ id: meeting.id });

      if (!deleted) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
      }
      return "Deleted Successfully";
    }),
  healthCheck: publicProcedure.query(() => "OK"),
  privateData: protectedProcedure.query(({ ctx }) => ({
    message: "This is private",
    user: ctx.session.user,
  })),
});

async function requireMeeting(meetingId: string, userId: string) {
  if (!(await findOwnedMeeting(meetingId, userId))) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Meeting not found" });
  }
}

export type AppRouter = typeof appRouter;
