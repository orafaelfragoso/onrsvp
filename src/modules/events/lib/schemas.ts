import { z } from 'zod'

import { isValidEventTimeZone, normalizeEventStartsAtInput } from '@/shared/lib/event-time'

const requiredText = (fieldName: string) => z.string().trim().min(1, `${fieldName} is required.`)

const eventIdValueSchema = z.string().trim().min(1, 'Event id is required.')
const startsAtSchema = z.union([
  z.date(),
  z.string().trim().min(1, 'Start date and time is required.'),
])
const timeZoneSchema = z
  .string()
  .trim()
  .min(1, 'Time zone is required.')
  .refine(isValidEventTimeZone, 'Select a valid time zone.')

const eventFieldsObjectSchema = z.object({
  title: requiredText('Title'),
  description: requiredText('Description'),
  startsAt: startsAtSchema,
  location: requiredText('Location'),
  capacity: z.union([z.null(), z.number().int().min(1, 'Capacity must be at least 1.')]),
  timezone: timeZoneSchema,
})

function transformEventFields<
  T extends {
    startsAt: Date | string
    timezone: string
  },
>(schema: z.ZodType<T>) {
  return schema.transform((value, ctx) => {
    const startsAt = normalizeEventStartsAtInput(value.startsAt, value.timezone)

    if (Number.isNaN(startsAt.getTime())) {
      ctx.addIssue({
        code: 'custom',
        path: ['startsAt'],
        message: 'Enter a valid start date and time.',
      })

      return z.NEVER
    }

    return {
      ...value,
      startsAt,
    }
  })
}

export const eventFieldsSchema = transformEventFields(eventFieldsObjectSchema)

export const eventIdSchema = z.object({
  eventId: eventIdValueSchema,
})

export const createEventSchema = eventFieldsSchema

export const updateEventSchema = transformEventFields(
  eventIdSchema.extend(eventFieldsObjectSchema.shape),
)

export const deleteEventSchema = eventIdSchema

export type EventFieldsInput = z.infer<typeof eventFieldsSchema>
export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>
export type DeleteEventInput = z.infer<typeof deleteEventSchema>
