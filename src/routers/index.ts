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
import { authClient } from "@/lib/auth-client";

export const appRouter = router({
  getUser: publicProcedure.query(async ({ ctx }) => {
    return await db.query.user.findFirst({
      where: (u, {eq}) => eq(u.id, ctx.session?.user.id!)
    })
  }),
  editUserData: publicProcedure
    .input(
      z.object({
        username: z.string(),
        email: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await db
        .update(user)
        .set({ name: input.username, email: input.email })
        .where(eq(user.id, ctx.session?.user.id!));
    }),
  deleteUser: publicProcedure.mutation(async ({ ctx }) => {
    await db.delete(user).where(eq(user.id, ctx.session?.user.id!));
    return "Deleted Successfully";
  }),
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

  deleteMeeting: publicProcedure
    .input(
      z.object({
        meetingId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await db.delete(meeting).where(eq(meeting.id, input.meetingId));
      return "Deleted Successfully";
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
