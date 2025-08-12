import type { Meeting } from "@/db/schema/meeting";
import {
  protectedProcedure, publicProcedure,
  router,
} from "../lib/trpc";

export const appRouter = router({

  createMeeting: publicProcedure.mutation(async ({ ctx }) => {

    const meeting: Meeting = ctx.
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
