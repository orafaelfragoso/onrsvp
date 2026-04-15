import { randomBytes } from 'node:crypto'
import {
  ActivityAction,
  ActivityActorType,
  Prisma,
  type PrismaClient,
  RsvpStatus,
} from '@prisma/client'
import { TRPCError } from '@trpc/server'

import { getOwnedEventOrThrow } from '@/modules/events/server/service'

import type {
  CancelRsvpInput,
  CheckInByCodeInput,
  CheckInRsvpInput,
  ListRsvpsByEventInput,
  PublicEventLookupInput,
  SubmitRsvpInput,
} from '../lib/schemas'

const CHECK_IN_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CHECK_IN_CODE_ATTEMPTS = 20
const CHECK_IN_CODE_LENGTH = 6
const DUPLICATE_RSVP_MESSAGE = 'An RSVP already exists for this guest email.'
const TRANSACTION_ATTEMPTS = 5
export type PublicRsvpEvent = {
  id: string
  title: string
  description: string
  startsAt: Date
  timezone: string
  location: string
  capacity: number | null
  shareSlug: string
  confirmedRsvpCount: number
  remainingCapacity: number | null
}
export type PublicRsvpSubmission = {
  id: string
  eventId: string
  guestName: string
  guestEmail: string
  status: RsvpStatus
  checkInCode: string | null
}

function randomString(length: number, alphabet: string) {
  const bytes = randomBytes(length)

  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('')
}

function isKnownRequestError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError
}

function hasUniqueConstraintTarget(error: unknown, fields: string[]) {
  if (!isKnownRequestError(error) || error.code !== 'P2002') {
    return false
  }

  const target = error.meta?.target

  if (!Array.isArray(target)) {
    return false
  }

  return fields.every((field) => target.includes(field))
}

function isRetryableTransactionError(error: unknown) {
  return (
    (isKnownRequestError(error) && error.code === 'P2034') ||
    hasUniqueConstraintTarget(error, ['checkInCode'])
  )
}

async function runTransactionWithRetries<T>(
  db: PrismaClient,
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  for (let attempt = 0; attempt < TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await db.$transaction((tx) => operation(tx), {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      })
    } catch (error) {
      if (attempt < TRANSACTION_ATTEMPTS - 1 && isRetryableTransactionError(error)) {
        continue
      }

      throw error
    }
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Could not complete the RSVP operation.',
  })
}

async function generateUniqueCheckInCode(tx: Prisma.TransactionClient) {
  for (let attempt = 0; attempt < CHECK_IN_CODE_ATTEMPTS; attempt += 1) {
    const checkInCode = randomString(CHECK_IN_CODE_LENGTH, CHECK_IN_CODE_ALPHABET)
    const existingRsvp = await tx.rsvp.findUnique({
      where: {
        checkInCode,
      },
      select: {
        id: true,
      },
    })

    if (!existingRsvp) {
      return checkInCode
    }
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Could not generate a check-in code.',
  })
}

function buildActivityMetadata(guestName: string, guestEmail: string) {
  return {
    guestEmail,
    guestName,
  }
}

function throwDuplicateRsvpError() {
  throw new TRPCError({
    code: 'CONFLICT',
    message: DUPLICATE_RSVP_MESSAGE,
  })
}

async function createActivityLog(
  tx: Prisma.TransactionClient,
  args: {
    action: ActivityAction
    actorType: ActivityActorType
    eventId: string
    guestEmail: string
    guestName: string
    rsvpId: string
  },
) {
  await tx.activityLog.create({
    data: {
      eventId: args.eventId,
      rsvpId: args.rsvpId,
      actorType: args.actorType,
      action: args.action,
      metadata: buildActivityMetadata(args.guestName, args.guestEmail),
    },
  })
}

async function getOwnedRsvpOrThrow(
  tx: Prisma.TransactionClient,
  organizerId: string,
  eventId: string,
  rsvpId: string,
) {
  const rsvp = await tx.rsvp.findFirst({
    where: {
      id: rsvpId,
      eventId,
      event: {
        organizerId,
      },
    },
  })

  if (!rsvp) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'RSVP not found.',
    })
  }

  return rsvp
}

function assertCheckInAllowed(rsvp: { checkedInAt: Date | null; status: RsvpStatus }) {
  if (rsvp.status === RsvpStatus.CANCELLED) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Cancelled RSVPs cannot be checked in.',
    })
  }

  if (rsvp.checkedInAt) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'This RSVP has already been checked in.',
    })
  }
}

async function checkInRsvpOnce(tx: Prisma.TransactionClient, rsvpId: string) {
  const checkedInAt = new Date()
  const result = await tx.rsvp.updateMany({
    where: {
      id: rsvpId,
      status: RsvpStatus.CONFIRMED,
      checkedInAt: null,
    },
    data: {
      checkedInAt,
    },
  })

  if (result.count !== 1) {
    const currentRsvp = await tx.rsvp.findUnique({
      where: {
        id: rsvpId,
      },
    })

    if (!currentRsvp) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'RSVP not found.',
      })
    }

    assertCheckInAllowed(currentRsvp)

    throw new TRPCError({
      code: 'CONFLICT',
      message: 'This RSVP could not be checked in.',
    })
  }

  const checkedInRsvp = await tx.rsvp.findUnique({
    where: {
      id: rsvpId,
    },
  })

  if (!checkedInRsvp) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'RSVP not found.',
    })
  }

  return checkedInRsvp
}

export async function getPublicEventByShareSlug(
  db: PrismaClient,
  input: PublicEventLookupInput,
): Promise<PublicRsvpEvent> {
  const event = await db.event.findUnique({
    where: {
      shareSlug: input.shareSlug,
    },
  })

  if (!event) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Event not found.',
    })
  }

  const confirmedRsvpCount = await db.rsvp.count({
    where: {
      eventId: event.id,
      status: RsvpStatus.CONFIRMED,
    },
  })

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startsAt: event.startsAt,
    timezone: event.timezone,
    location: event.location,
    capacity: event.capacity,
    shareSlug: event.shareSlug,
    confirmedRsvpCount,
    remainingCapacity:
      event.capacity === null ? null : Math.max(event.capacity - confirmedRsvpCount, 0),
  }
}

export async function submitPublicRsvp(db: PrismaClient, input: SubmitRsvpInput) {
  try {
    return await runTransactionWithRetries(db, async (tx) => {
      const event = await tx.event.findUnique({
        where: {
          shareSlug: input.shareSlug,
        },
        select: {
          id: true,
          capacity: true,
        },
      })

      if (!event) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Event not found.',
        })
      }

      const existingRsvp = await tx.rsvp.findUnique({
        where: {
          eventId_guestEmail: {
            eventId: event.id,
            guestEmail: input.email,
          },
        },
      })

      if (existingRsvp) {
        throwDuplicateRsvpError()
      }

      const confirmedRsvpCount = await tx.rsvp.count({
        where: {
          eventId: event.id,
          status: RsvpStatus.CONFIRMED,
        },
      })

      if (event.capacity !== null && confirmedRsvpCount >= event.capacity) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'This event is already at full capacity.',
        })
      }

      const checkInCode = await generateUniqueCheckInCode(tx)

      const rsvp = await tx.rsvp.create({
        data: {
          eventId: event.id,
          guestName: input.name,
          guestEmail: input.email,
          status: RsvpStatus.CONFIRMED,
          checkInCode,
        },
      })

      await createActivityLog(tx, {
        eventId: event.id,
        rsvpId: rsvp.id,
        actorType: ActivityActorType.GUEST,
        action: ActivityAction.RSVP_CONFIRMED,
        guestEmail: rsvp.guestEmail,
        guestName: rsvp.guestName,
      })

      return {
        id: rsvp.id,
        eventId: rsvp.eventId,
        guestName: rsvp.guestName,
        guestEmail: rsvp.guestEmail,
        status: rsvp.status,
        checkInCode: rsvp.checkInCode,
      } satisfies PublicRsvpSubmission
    })
  } catch (error) {
    if (hasUniqueConstraintTarget(error, ['eventId', 'guestEmail'])) {
      throwDuplicateRsvpError()
    }

    throw error
  }
}

export async function listRsvpsByEvent(
  db: PrismaClient,
  organizerId: string,
  input: ListRsvpsByEventInput,
) {
  await getOwnedEventOrThrow(db, organizerId, input.eventId)

  return db.rsvp.findMany({
    where: {
      eventId: input.eventId,
    },
    orderBy: [
      {
        createdAt: 'asc',
      },
      {
        id: 'asc',
      },
    ],
  })
}

export async function cancelRsvp(db: PrismaClient, organizerId: string, input: CancelRsvpInput) {
  return runTransactionWithRetries(db, async (tx) => {
    await getOwnedEventOrThrow(tx, organizerId, input.eventId)

    const rsvp = await getOwnedRsvpOrThrow(tx, organizerId, input.eventId, input.rsvpId)

    if (rsvp.status === RsvpStatus.CANCELLED) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'This RSVP is already cancelled.',
      })
    }

    const cancelledRsvp = await tx.rsvp.update({
      where: {
        id: rsvp.id,
      },
      data: {
        status: RsvpStatus.CANCELLED,
        checkInCode: rsvp.checkedInAt ? rsvp.checkInCode : null,
        checkedInAt: null,
      },
    })

    await createActivityLog(tx, {
      eventId: input.eventId,
      rsvpId: cancelledRsvp.id,
      actorType: ActivityActorType.ORGANIZER,
      action: ActivityAction.RSVP_CANCELLED,
      guestEmail: cancelledRsvp.guestEmail,
      guestName: cancelledRsvp.guestName,
    })

    return cancelledRsvp
  })
}

export async function checkInRsvp(db: PrismaClient, organizerId: string, input: CheckInRsvpInput) {
  return runTransactionWithRetries(db, async (tx) => {
    await getOwnedEventOrThrow(tx, organizerId, input.eventId)

    const rsvp = await getOwnedRsvpOrThrow(tx, organizerId, input.eventId, input.rsvpId)

    assertCheckInAllowed(rsvp)

    const checkedInRsvp = await checkInRsvpOnce(tx, rsvp.id)

    await createActivityLog(tx, {
      eventId: input.eventId,
      rsvpId: checkedInRsvp.id,
      actorType: ActivityActorType.ORGANIZER,
      action: ActivityAction.RSVP_CHECKED_IN,
      guestEmail: checkedInRsvp.guestEmail,
      guestName: checkedInRsvp.guestName,
    })

    return checkedInRsvp
  })
}

export async function checkInRsvpByCode(
  db: PrismaClient,
  organizerId: string,
  input: CheckInByCodeInput,
) {
  return runTransactionWithRetries(db, async (tx) => {
    await getOwnedEventOrThrow(tx, organizerId, input.eventId)

    const rsvp = await tx.rsvp.findFirst({
      where: {
        eventId: input.eventId,
        checkInCode: input.checkInCode,
        event: {
          organizerId,
        },
      },
    })

    if (!rsvp) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'RSVP not found.',
      })
    }

    assertCheckInAllowed(rsvp)

    const checkedInRsvp = await checkInRsvpOnce(tx, rsvp.id)

    await createActivityLog(tx, {
      eventId: input.eventId,
      rsvpId: checkedInRsvp.id,
      actorType: ActivityActorType.ORGANIZER,
      action: ActivityAction.RSVP_CHECKED_IN,
      guestEmail: checkedInRsvp.guestEmail,
      guestName: checkedInRsvp.guestName,
    })

    return checkedInRsvp
  })
}
