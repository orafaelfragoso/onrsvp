import { createTRPCRouter, protectedProcedure } from '@/trpc/init'
import { listActivityLogByEventSchema } from '../lib/schemas'
import { listActivityLogByEvent } from '../server/service'

export const activityLogRouter = createTRPCRouter({
  listByEvent: protectedProcedure
    .input(listActivityLogByEventSchema)
    .query(({ ctx, input }) => listActivityLogByEvent(ctx.db, ctx.user.id, input.eventId)),
})
