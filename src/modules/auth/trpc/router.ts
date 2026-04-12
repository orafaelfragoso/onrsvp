import { createTRPCRouter, publicProcedure } from '@/trpc/init'

export const authRouter = createTRPCRouter({
  health: publicProcedure.query(() => ({
    ok: true,
  })),
})
