import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/trpc/init'

export const authRouter = createTRPCRouter({
  session: publicProcedure.query(({ ctx }) => ({
    authenticated: Boolean(ctx.user),
    user: ctx.user,
  })),
  me: protectedProcedure.query(({ ctx }) => ({
    user: ctx.user,
  })),
})
