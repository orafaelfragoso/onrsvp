import { hashPassword } from 'better-auth/crypto'
import { addDays, set } from 'date-fns'

import { prisma } from '../src/shared/db/client'

const ADMIN_EMAIL = 'admin@test.com'
const ADMIN_PASSWORD = '12345678'

const eventSeeds = [
  {
    shareSlug: 'admin-spring-launch',
    title: 'Admin Spring Launch',
    description: 'A small launch event for the seeded organizer account.',
    startsAt: set(addDays(new Date(), 7), {
      hours: 19,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
    }),
    timezone: 'America/Sao_Paulo',
    location: 'Sao Paulo HQ',
    capacity: 40,
  },
  {
    shareSlug: 'admin-community-brunch',
    title: 'Admin Community Brunch',
    description: 'A casual follow-up event to validate RSVP and dashboard flows.',
    startsAt: set(addDays(new Date(), 14), {
      hours: 11,
      minutes: 30,
      seconds: 0,
      milliseconds: 0,
    }),
    timezone: 'America/Sao_Paulo',
    location: 'Jardins, Sao Paulo',
    capacity: 18,
  },
] as const

async function seedAdminAccount() {
  const password = await hashPassword(ADMIN_PASSWORD)

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: {
        email: ADMIN_EMAIL,
      },
      update: {
        name: 'Admin',
        emailVerified: true,
      },
      create: {
        name: 'Admin',
        email: ADMIN_EMAIL,
        emailVerified: true,
      },
      select: {
        id: true,
        email: true,
      },
    })

    const credentialAccounts = await tx.account.findMany({
      where: {
        userId: user.id,
        providerId: 'credential',
      },
      select: {
        id: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    })

    const [primaryCredentialAccount, ...duplicateCredentialAccounts] = credentialAccounts

    if (primaryCredentialAccount) {
      await tx.account.update({
        where: {
          id: primaryCredentialAccount.id,
        },
        data: {
          accountId: user.id,
          password,
        },
      })
    } else {
      await tx.account.create({
        data: {
          userId: user.id,
          providerId: 'credential',
          accountId: user.id,
          password,
        },
      })
    }

    if (duplicateCredentialAccounts.length > 0) {
      await tx.account.deleteMany({
        where: {
          id: {
            in: duplicateCredentialAccounts.map(({ id }) => id),
          },
        },
      })
    }

    return user
  })
}

async function seedEvents(organizerId: string) {
  await Promise.all(
    eventSeeds.map((event) =>
      prisma.event.upsert({
        where: {
          shareSlug: event.shareSlug,
        },
        update: {
          organizerId,
          title: event.title,
          description: event.description,
          startsAt: event.startsAt,
          timezone: event.timezone,
          location: event.location,
          capacity: event.capacity,
        },
        create: {
          organizerId,
          title: event.title,
          description: event.description,
          startsAt: event.startsAt,
          timezone: event.timezone,
          location: event.location,
          capacity: event.capacity,
          shareSlug: event.shareSlug,
        },
      }),
    ),
  )
}

async function main() {
  const admin = await seedAdminAccount()
  await seedEvents(admin.id)

  console.log(
    `Seeded ${ADMIN_EMAIL} with password ${ADMIN_PASSWORD} and ${eventSeeds.length} events.`,
  )
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
