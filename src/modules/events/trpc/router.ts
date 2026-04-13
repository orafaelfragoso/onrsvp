import {
  createEventForOrganizer,
  deleteEventForOrganizer,
  getEventByIdForOrganizer,
  listEventsByOrganizer,
  updateEventForOrganizer,
} from '@/modules/events/server/service'
import { createTRPCRouter, protectedProcedure } from '@/trpc/init'

import {
  createEventSchema,
  deleteEventSchema,
  eventIdSchema,
  updateEventSchema,
} from '../lib/schemas'

export const eventsRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) => listEventsByOrganizer(ctx.db, ctx.user.id)),
  getById: protectedProcedure
    .input(eventIdSchema)
    .query(({ ctx, input }) => getEventByIdForOrganizer(ctx.db, ctx.user.id, input.eventId)),
  create: protectedProcedure
    .input(createEventSchema)
    .mutation(({ ctx, input }) => createEventForOrganizer(ctx.db, ctx.user.id, input)),
  update: protectedProcedure
    .input(updateEventSchema)
    .mutation(({ ctx, input }) => updateEventForOrganizer(ctx.db, ctx.user.id, input)),
  delete: protectedProcedure
    .input(deleteEventSchema)
    .mutation(({ ctx, input }) => deleteEventForOrganizer(ctx.db, ctx.user.id, input.eventId)),
})
