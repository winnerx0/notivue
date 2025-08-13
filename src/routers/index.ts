import { meeting, type Meeting } from "@/db/schema/meeting";
import {
  protectedProcedure, publicProcedure,
  router,
} from "../lib/trpc";
import z from "zod";
import { db } from "@/db";

export const appRouter = router({

  createMeeting: publicProcedure.input(z.object({
    name: z.string()
  })).query(async ({ input }) => {
    await db.insert(meeting).values({ name: input.name })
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
