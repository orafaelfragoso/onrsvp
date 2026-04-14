import './load-env'
import { randomUUID } from 'node:crypto'

import { ActivityAction, ActivityActorType, type Prisma, RsvpStatus } from '@prisma/client'
import { addDays } from 'date-fns'
import { vi } from 'vitest'

import type { AuthSession } from '@/modules/auth/lib/types'
import { assertSafeTestDatabaseUrl, resolveTestDatabaseUrl } from './src/shared/db/url'

const testDatabaseUrl = resolveTestDatabaseUrl(process.env)

assertSafeTestDatabaseUrl({
  databaseUrl: process.env.DATABASE_URL,
  testDatabaseUrl,
})

Reflect.set(process.env, 'NODE_ENV', 'test')
Reflect.set(process.env, 'DATABASE_URL', testDatabaseUrl)
Reflect.set(
  process.env,
  'BETTER_AUTH_SECRET',
  process.env.BETTER_AUTH_SECRET ?? 'test-secret-that-is-at-least-thirty-two-characters',
)
Reflect.set(process.env, 'BETTER_AUTH_URL', process.env.BETTER_AUTH_URL ?? 'http://localhost:3000')
Reflect.set(
  process.env,
  'NEXT_PUBLIC_APP_URL',
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
)

vi.mock('server-only', () => ({}))

let sequence = 0

function nextSequence() {
  sequence += 1

  return sequence
}

async function getPrisma() {
  const { prisma } = await import('@/shared/db/client')

  return prisma
}

async function _resetDatabase() {
  const prisma = await getPrisma()

  await prisma.activityLog.deleteMany()
  await prisma.rsvp.deleteMany()
  await prisma.event.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.verification.deleteMany()
  await prisma.user.deleteMany()
}

async function _createUser(overrides: Partial<Prisma.UserCreateInput> = {}) {
  const prisma = await getPrisma()
  const current = nextSequence()

  return prisma.user.create({
    data: {
      name: `User ${current}`,
      email: `user-${current}@example.com`,
      emailVerified: true,
      ...overrides,
    },
  })
}

async function _createCaller(user?: Awaited<ReturnType<typeof _createUser>>) {
  const [{ createInnerTRPCContext }, { appRouter }] = await Promise.all([
    import('@/trpc/context'),
    import('@/trpc/root'),
  ])
  const session = user
    ? ({
        session: {
          id: `session-${user.id}`,
          token: `token-${randomUUID()}`,
          expiresAt: addDays(new Date(), 1),
          createdAt: new Date(),
          updatedAt: new Date(),
          ipAddress: null,
          userAgent: 'vitest',
          userId: user.id,
        },
        user,
      } as AuthSession)
    : null

  return appRouter.createCaller(
    await createInnerTRPCContext({
      session,
    }),
  )
}

async function _createEvent(
  organizerId: string,
  overrides: Partial<Prisma.EventUncheckedCreateInput> = {},
) {
  const prisma = await getPrisma()
  const current = nextSequence()

  return prisma.event.create({
    data: {
      organizerId,
      title: `Event ${current}`,
      description: `Description ${current}`,
      startsAt: new Date(
        `2026-06-${String(((current - 1) % 9) + 1).padStart(2, '0')}T18:00:00.000Z`,
      ),
      timezone: 'America/Sao_Paulo',
      location: `Venue ${current}`,
      capacity: null,
      shareSlug: `event-${current}-${randomUUID().slice(0, 8)}`,
      ...overrides,
    },
  })
}

async function _createRsvp(
  eventId: string,
  overrides: Partial<Prisma.RsvpUncheckedCreateInput> = {},
) {
  const prisma = await getPrisma()
  const current = nextSequence()

  return prisma.rsvp.create({
    data: {
      eventId,
      guestName: `Guest ${current}`,
      guestEmail: `guest-${current}@example.com`,
      status: RsvpStatus.CONFIRMED,
      checkInCode: `CHK${String(current).padStart(3, '0')}`,
      checkedInAt: null,
      ...overrides,
    },
  })
}

async function _createActivityLog(
  eventId: string,
  rsvpId?: string | null,
  overrides: Partial<Prisma.ActivityLogUncheckedCreateInput> = {},
) {
  const prisma = await getPrisma()

  return prisma.activityLog.create({
    data: {
      eventId,
      rsvpId: rsvpId ?? null,
      actorType: ActivityActorType.ORGANIZER,
      action: ActivityAction.RSVP_CONFIRMED,
      metadata: {
        source: 'test',
      },
      ...overrides,
    },
  })
}

Object.assign(globalThis, {
  createActivityLog: _createActivityLog,
  createCaller: _createCaller,
  createEvent: _createEvent,
  createRsvp: _createRsvp,
  createUser: _createUser,
  resetDatabase: _resetDatabase,
})

declare global {
  var createActivityLog: typeof _createActivityLog
  var createCaller: typeof _createCaller
  var createEvent: typeof _createEvent
  var createRsvp: typeof _createRsvp
  var createUser: typeof _createUser
  var resetDatabase: typeof _resetDatabase
}

if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  })
}
