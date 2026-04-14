import 'server-only'

import {
  type ActivityAction,
  type ActivityActorType,
  type PrismaClient,
  RsvpStatus,
} from '@prisma/client'
import { TRPCError } from '@trpc/server'

import { getEventByIdForOrganizer, listEventsByOrganizer } from '@/modules/events/server/service'

export type DashboardActivityItem = {
  id: string
  action: ActivityAction
  actorType: ActivityActorType
  createdAt: Date
  eventId: string
  eventTitle: string
  guestEmail: string | null
  guestName: string | null
}

export type DashboardOverview = {
  metrics: {
    upcomingEventCount: number
    totalRsvpCount: number
    confirmedRsvpCount: number
    checkedInCount: number
  }
  upcomingEvents: Array<{
    id: string
    title: string
    startsAt: Date
    timezone: string
    location: string
    capacity: number | null
    confirmedCount: number
    remainingCapacity: number | null
  }>
  recentActivity: DashboardActivityItem[]
}

export type DashboardEventsListItem = Awaited<ReturnType<typeof listEventsByOrganizer>>[number]

export type DashboardEventDetail = {
  event: Awaited<ReturnType<typeof getEventByIdForOrganizer>>
  recentRsvps: Array<{
    id: string
    guestName: string
    guestEmail: string
    status: RsvpStatus
    checkInCode: string | null
    checkedInAt: Date | null
    createdAt: Date
  }>
  recentActivity: DashboardActivityItem[]
}

type DashboardEventEditorData = {
  title: string
  description: string
  startsAt: Date
  timezone: string
  location: string
  capacity: number | null
}

function isNotFoundError(error: unknown) {
  return error instanceof TRPCError && error.code === 'NOT_FOUND'
}

function mapActivityItem(activityLog: {
  id: string
  action: ActivityAction
  actorType: ActivityActorType
  createdAt: Date
  event: { id: string; title: string }
  rsvp: { guestEmail: string; guestName: string } | null
}) {
  return {
    id: activityLog.id,
    action: activityLog.action,
    actorType: activityLog.actorType,
    createdAt: activityLog.createdAt,
    eventId: activityLog.event.id,
    eventTitle: activityLog.event.title,
    guestEmail: activityLog.rsvp?.guestEmail ?? null,
    guestName: activityLog.rsvp?.guestName ?? null,
  } satisfies DashboardActivityItem
}

export async function getDashboardOverview(
  db: PrismaClient,
  organizerId: string,
  now: Date = new Date(),
): Promise<DashboardOverview> {
  const [
    upcomingEventCount,
    totalRsvpCount,
    confirmedRsvpCount,
    checkedInCount,
    recentActivityRaw,
  ] = await Promise.all([
    db.event.count({
      where: {
        organizerId,
        startsAt: {
          gte: now,
        },
      },
    }),
    db.rsvp.count({
      where: {
        event: {
          organizerId,
        },
      },
    }),
    db.rsvp.count({
      where: {
        event: {
          organizerId,
        },
        status: RsvpStatus.CONFIRMED,
      },
    }),
    db.rsvp.count({
      where: {
        event: {
          organizerId,
        },
        checkedInAt: {
          not: null,
        },
      },
    }),
    db.activityLog.findMany({
      where: {
        event: {
          organizerId,
        },
      },
      orderBy: [
        {
          createdAt: 'desc',
        },
        {
          id: 'desc',
        },
      ],
      take: 8,
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
        rsvp: {
          select: {
            guestEmail: true,
            guestName: true,
          },
        },
      },
    }),
  ])

  const upcomingEventsRaw = await db.event.findMany({
    where: {
      organizerId,
      startsAt: {
        gte: now,
      },
    },
    orderBy: [
      {
        startsAt: 'asc',
      },
      {
        id: 'asc',
      },
    ],
    take: 5,
    select: {
      id: true,
      title: true,
      startsAt: true,
      timezone: true,
      location: true,
      capacity: true,
    },
  })

  const confirmedCounts =
    upcomingEventsRaw.length === 0
      ? []
      : await db.rsvp.groupBy({
          by: ['eventId'],
          where: {
            eventId: {
              in: upcomingEventsRaw.map(({ id }) => id),
            },
            status: RsvpStatus.CONFIRMED,
          },
          _count: {
            _all: true,
          },
        })

  const confirmedCountByEventId = new Map(
    confirmedCounts.map(({ eventId, _count }) => [eventId, _count._all]),
  )

  return {
    metrics: {
      upcomingEventCount,
      totalRsvpCount,
      confirmedRsvpCount,
      checkedInCount,
    },
    upcomingEvents: upcomingEventsRaw.map((event) => {
      const confirmedCount = confirmedCountByEventId.get(event.id) ?? 0

      return {
        ...event,
        confirmedCount,
        remainingCapacity:
          event.capacity === null ? null : Math.max(event.capacity - confirmedCount, 0),
      }
    }),
    recentActivity: recentActivityRaw.map(mapActivityItem),
  }
}

export async function getDashboardEventsList(db: PrismaClient, organizerId: string) {
  return listEventsByOrganizer(db, organizerId)
}

export async function getDashboardEventDetail(
  db: PrismaClient,
  organizerId: string,
  eventId: string,
): Promise<DashboardEventDetail | null> {
  try {
    const [event, recentRsvps, recentActivityRaw] = await Promise.all([
      getEventByIdForOrganizer(db, organizerId, eventId),
      db.rsvp.findMany({
        where: {
          eventId,
          event: {
            organizerId,
          },
        },
        orderBy: [
          {
            createdAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        take: 8,
        select: {
          id: true,
          guestName: true,
          guestEmail: true,
          status: true,
          checkInCode: true,
          checkedInAt: true,
          createdAt: true,
        },
      }),
      db.activityLog.findMany({
        where: {
          eventId,
          event: {
            organizerId,
          },
        },
        orderBy: [
          {
            createdAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        take: 8,
        include: {
          event: {
            select: {
              id: true,
              title: true,
            },
          },
          rsvp: {
            select: {
              guestEmail: true,
              guestName: true,
            },
          },
        },
      }),
    ])

    return {
      event,
      recentRsvps,
      recentActivity: recentActivityRaw.map(mapActivityItem),
    }
  } catch (error) {
    if (isNotFoundError(error)) {
      return null
    }

    throw error
  }
}

export async function getDashboardEventEditorData(
  db: PrismaClient,
  organizerId: string,
  eventId: string,
): Promise<DashboardEventEditorData | null> {
  try {
    const event = await getEventByIdForOrganizer(db, organizerId, eventId)

    return {
      title: event.title,
      description: event.description,
      startsAt: event.startsAt,
      timezone: event.timezone,
      location: event.location,
      capacity: event.capacity,
    }
  } catch (error) {
    if (isNotFoundError(error)) {
      return null
    }

    throw error
  }
}
