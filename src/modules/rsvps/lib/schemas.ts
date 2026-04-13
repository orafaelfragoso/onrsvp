import { z } from 'zod'

const eventIdValueSchema = z.string().trim().min(1, 'Event id is required.')
const rsvpIdValueSchema = z.string().trim().min(1, 'RSVP id is required.')
const shareSlugValueSchema = z.string().trim().toLowerCase().min(1, 'Share slug is required.')
const guestNameValueSchema = z.string().trim().min(1, 'Guest name is required.')
const guestEmailValueSchema = z.string().trim().toLowerCase().email('Enter a valid email address.')
const checkInCodeValueSchema = z.string().trim().toUpperCase().min(1, 'Check-in code is required.')

export const publicEventLookupSchema = z.object({
  shareSlug: shareSlugValueSchema,
})

export const submitRsvpSchema = z.object({
  shareSlug: shareSlugValueSchema,
  name: guestNameValueSchema,
  email: guestEmailValueSchema,
})

export const listRsvpsByEventSchema = z.object({
  eventId: eventIdValueSchema,
})

export const cancelRsvpSchema = z.object({
  eventId: eventIdValueSchema,
  rsvpId: rsvpIdValueSchema,
})

export const checkInRsvpSchema = z.object({
  eventId: eventIdValueSchema,
  rsvpId: rsvpIdValueSchema,
})

export const checkInByCodeSchema = z.object({
  eventId: eventIdValueSchema,
  checkInCode: checkInCodeValueSchema,
})

export type PublicEventLookupInput = z.infer<typeof publicEventLookupSchema>
export type SubmitRsvpInput = z.infer<typeof submitRsvpSchema>
export type ListRsvpsByEventInput = z.infer<typeof listRsvpsByEventSchema>
export type CancelRsvpInput = z.infer<typeof cancelRsvpSchema>
export type CheckInRsvpInput = z.infer<typeof checkInRsvpSchema>
export type CheckInByCodeInput = z.infer<typeof checkInByCodeSchema>
