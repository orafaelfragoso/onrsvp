import { randomBytes } from 'node:crypto'
import { type Prisma, type PrismaClient, RsvpStatus } from '@prisma/client'
import { TRPCError } from '@trpc/server'

import type { CreateEventInput, UpdateEventInput } from '../lib/schemas'

export type DatabaseClient = PrismaClient | Prisma.TransactionClient

const SHARE_SLUG_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const SHARE_SLUG_ATTEMPTS = 20
const SHARE_SLUG_SUFFIX_LENGTH = 6

function randomString(length: number, alphabet: string) {
  const bytes = randomBytes(length)

  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

function slugifyTitle(title: string) {
  const slug = title
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug || 'event'
}

async function generateUniqueShareSlug(db: DatabaseClient, title: string) {
  const slugBase = slugifyTitle(title)

  for (let attempt = 0; attempt < SHARE_SLUG_ATTEMPTS; attempt += 1) {
    const shareSlug = `${slugBase}-${randomString(SHARE_SLUG_SUFFIX_LENGTH, SHARE_SLUG_ALPHABET)}`
    const existingEvent = await db.event.findUnique({
      where: {
        shareSlug,
      },
      select: {
        id: true,
      },
    })

    if (!existingEvent) {
      return shareSlug
    }
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Could not generate a share slug for this event.',
  })
}

function buildRsvpCounts(rsvps: Array<{ checkedInAt: Date | null; status: RsvpStatus }>) {
  const totalRsvps = rsvps.length
  const confirmedRsvps = rsvps.filter(({ status }) => status === RsvpStatus.CONFIRMED).length
  const cancelledRsvps = rsvps.filter(({ status }) => status === RsvpStatus.CANCELLED).length
  const checkedInRsvps = rsvps.filter(({ checkedInAt }) => checkedInAt !== null).length

  return {
    totalRsvps,
    confirmedRsvps,
    cancelledRsvps,
    checkedInRsvps,
  }
}

export async function getOwnedEventOrThrow(
  db: DatabaseClient,
  organizerId: string,
  eventId: string,
) {
  const event = await db.event.findFirst({
    where: {
      id: eventId,
      organizerId,
    },
  })

  if (!event) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Event not found.',
    })
  }

  return event
}

export async function listEventsByOrganizer(db: PrismaClient, organizerId: string) {
  const events = await db.event.findMany({
    where: {
      organizerId,
    },
    orderBy: [
      {
        startsAt: 'asc',
      },
      {
        id: 'asc',
      },
    ],
    include: {
      _count: {
        select: {
          rsvps: true,
        },
      },
      rsvps: {
        where: {
          checkedInAt: {
            not: null,
          },
        },
        select: {
          id: true,
        },
      },
    },
  })

  return events.map(({ _count, rsvps, ...event }) => ({
    ...event,
    rsvpCount: _count.rsvps,
    checkedInCount: rsvps.length,
  }))
}

export async function getEventByIdForOrganizer(
  db: PrismaClient,
  organizerId: string,
  eventId: string,
) {
  const event = await db.event.findFirst({
    where: {
      id: eventId,
      organizerId,
    },
    include: {
      rsvps: {
        select: {
          status: true,
          checkedInAt: true,
        },
      },
    },
  })

  if (!event) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Event not found.',
    })
  }

  const { rsvps, ...eventDetails } = event

  return {
    ...eventDetails,
    counts: buildRsvpCounts(rsvps),
  }
}

export async function createEventForOrganizer(
  db: PrismaClient,
  organizerId: string,
  input: CreateEventInput,
) {
  const shareSlug = await generateUniqueShareSlug(db, input.title)

  return db.event.create({
    data: {
      ...input,
      organizerId,
      shareSlug,
    },
  })
}

export async function updateEventForOrganizer(
  db: PrismaClient,
  organizerId: string,
  input: UpdateEventInput,
) {
  await getOwnedEventOrThrow(db, organizerId, input.eventId)

  return db.event.update({
    where: {
      id: input.eventId,
    },
    data: {
      title: input.title,
      description: input.description,
      startsAt: input.startsAt,
      location: input.location,
      capacity: input.capacity,
    },
  })
}

export async function deleteEventForOrganizer(
  db: PrismaClient,
  organizerId: string,
  eventId: string,
) {
  const deletedEvents = await db.event.deleteMany({
    where: {
      id: eventId,
      organizerId,
    },
  })

  if (deletedEvents.count === 0) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Event not found.',
    })
  }

  return {
    success: true,
  }
}
