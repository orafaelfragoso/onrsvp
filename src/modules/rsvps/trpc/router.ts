import { createTRPCRouter, publicProcedure } from '@/trpc/init'

export const rsvpsRouter = createTRPCRouter({
  health: publicProcedure.query(() => ({
    ok: true,
  })),
})
