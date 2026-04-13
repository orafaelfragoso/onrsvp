import type { PrismaClient } from '@prisma/client'

import { getOwnedEventOrThrow } from '@/modules/events/server/service'

export async function listActivityLogByEvent(
  db: PrismaClient,
  organizerId: string,
  eventId: string,
) {
  await getOwnedEventOrThrow(db, organizerId, eventId)

  return db.activityLog.findMany({
    where: {
      eventId,
    },
    orderBy: [
      {
        createdAt: 'desc',
      },
      {
        id: 'desc',
      },
    ],
    include: {
      rsvp: {
        select: {
          id: true,
          guestName: true,
          guestEmail: true,
          status: true,
          checkedInAt: true,
        },
      },
    },
  })
}
