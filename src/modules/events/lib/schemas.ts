import { z } from 'zod'

const requiredText = (fieldName: string) => z.string().trim().min(1, `${fieldName} is required.`)

const eventIdValueSchema = z.string().trim().min(1, 'Event id is required.')

export const eventFieldsSchema = z.object({
  title: requiredText('Title'),
  description: requiredText('Description'),
  startsAt: z.coerce.date(),
  location: requiredText('Location'),
  capacity: z.union([z.null(), z.number().int().min(1, 'Capacity must be at least 1.')]),
})

export const eventIdSchema = z.object({
  eventId: eventIdValueSchema,
})

export const createEventSchema = eventFieldsSchema

export const updateEventSchema = eventIdSchema.extend(eventFieldsSchema.shape)

export const deleteEventSchema = eventIdSchema

export type EventFieldsInput = z.infer<typeof eventFieldsSchema>
export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>
export type DeleteEventInput = z.infer<typeof deleteEventSchema>
