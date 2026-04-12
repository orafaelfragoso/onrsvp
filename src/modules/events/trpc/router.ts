import { createTRPCRouter, publicProcedure } from '@/trpc/init'

export const eventsRouter = createTRPCRouter({
  health: publicProcedure.query(() => ({
    ok: true,
  })),
})
