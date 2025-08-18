import {
  meeting,
  transcript,
  type Meeting,
  type Message,
} from "@/db/schema/meeting";
import { protectedProcedure, publicProcedure, router } from "../lib/trpc";
import z from "zod";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { desc, eq, sql } from "drizzle-orm";

export const appRouter = router({
  getMeetings: publicProcedure.query(async ({ ctx }) => {
    const meetings = await db
      .select()
      .from(meeting)
      .innerJoin(transcript, eq(meeting.id, transcript.meetingId))
      .where(eq(meeting.userId, ctx.session?.user.id!))
      .orderBy(desc(meeting.createdAt));
    return meetings;
  }),
  getMessages: publicProcedure.input(z.string()).query(async ({ input }) => {
    const messages = await db.query.message.findMany({
      where: (msg, { eq }) => eq(msg.meetingId, input),
      orderBy: (msg, { desc }) => desc(msg.createdAt),
    });
    return messages as Message[];
  }),
  createMeeting: publicProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        user: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const existingUser = await db
        .select()
        .from(user)
        .where(sql`${user.email} = ${input.user}`);
      await db
        .insert(meeting)
        .values({ id: input.id, name: input.name, userId: existingUser[0].id });
      return {
        message: "Created successfully",
      };
    }),

  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
});
export type AppRouter = typeof appRouter;
