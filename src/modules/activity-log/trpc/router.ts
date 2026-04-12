import { createTRPCRouter, publicProcedure } from '@/trpc/init'

export const activityLogRouter = createTRPCRouter({
  health: publicProcedure.query(() => ({
    ok: true,
  })),
})
