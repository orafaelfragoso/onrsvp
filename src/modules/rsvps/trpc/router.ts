import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/trpc/init'
import {
  cancelRsvpSchema,
  checkInByCodeSchema,
  checkInRsvpSchema,
  listRsvpsByEventSchema,
  publicEventLookupSchema,
  submitRsvpSchema,
} from '../lib/schemas'
import {
  cancelRsvp,
  checkInRsvp,
  checkInRsvpByCode,
  getPublicEventByShareSlug,
  listRsvpsByEvent,
  submitPublicRsvp,
} from '../server/service'

export const rsvpsRouter = createTRPCRouter({
  getPublicEvent: publicProcedure
    .input(publicEventLookupSchema)
    .query(({ ctx, input }) => getPublicEventByShareSlug(ctx.db, input)),
  submit: publicProcedure
    .input(submitRsvpSchema)
    .mutation(({ ctx, input }) => submitPublicRsvp(ctx.db, input)),
  listByEvent: protectedProcedure
    .input(listRsvpsByEventSchema)
    .query(({ ctx, input }) => listRsvpsByEvent(ctx.db, ctx.user.id, input)),
  cancel: protectedProcedure
    .input(cancelRsvpSchema)
    .mutation(({ ctx, input }) => cancelRsvp(ctx.db, ctx.user.id, input)),
  checkIn: protectedProcedure
    .input(checkInRsvpSchema)
    .mutation(({ ctx, input }) => checkInRsvp(ctx.db, ctx.user.id, input)),
  checkInByCode: protectedProcedure
    .input(checkInByCodeSchema)
    .mutation(({ ctx, input }) => checkInRsvpByCode(ctx.db, ctx.user.id, input)),
})
