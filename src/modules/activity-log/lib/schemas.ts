import { z } from 'zod'

export const listActivityLogByEventSchema = z.object({
  eventId: z.string().trim().min(1, 'Event id is required.'),
})

export type ListActivityLogByEventInput = z.infer<typeof listActivityLogByEventSchema>
