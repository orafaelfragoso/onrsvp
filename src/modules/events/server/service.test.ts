import { RsvpStatus } from '@prisma/client'

import { prisma } from '@/shared/db/client'

import { listPublicUpcomingEvents } from './service'

describe('listPublicUpcomingEvents', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('lists only future events ordered by start time and id', async () => {
    const organizer = await createUser()
    await createEvent(organizer.id, {
      startsAt: new Date('2026-05-30T18:00:00.000Z'),
      title: 'Past event',
    })
    const laterEvent = await createEvent(organizer.id, {
      startsAt: new Date('2026-06-02T18:00:00.000Z'),
      title: 'Later event',
      capacity: 20,
    })
    const earlierEvent = await createEvent(organizer.id, {
      startsAt: new Date('2026-06-01T18:00:00.000Z'),
      title: 'Earlier event',
      capacity: 10,
    })

    const events = await listPublicUpcomingEvents(prisma, new Date('2026-06-01T00:00:00.000Z'))

    expect(events.map(({ id }) => id)).toEqual([earlierEvent.id, laterEvent.id])
  })

  it('computes remaining capacity from confirmed RSVPs only', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id, {
      capacity: 3,
      shareSlug: 'launch-night',
    })

    await createRsvp(event.id, {
      guestEmail: 'confirmed@example.com',
      status: RsvpStatus.CONFIRMED,
    })
    await createRsvp(event.id, {
      guestEmail: 'cancelled@example.com',
      status: RsvpStatus.CANCELLED,
      checkInCode: null,
    })

    const [publicEvent] = await listPublicUpcomingEvents(
      prisma,
      new Date('2026-01-01T00:00:00.000Z'),
    )

    expect(publicEvent).toMatchObject({
      id: event.id,
      confirmedRsvpCount: 1,
      remainingCapacity: 2,
    })
  })

  it('returns null remaining capacity for unlimited events', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id, {
      capacity: null,
      shareSlug: 'open-house',
    })

    await createRsvp(event.id)
    await createRsvp(event.id, {
      guestEmail: 'second@example.com',
    })

    const [publicEvent] = await listPublicUpcomingEvents(
      prisma,
      new Date('2026-01-01T00:00:00.000Z'),
    )

    expect(publicEvent).toMatchObject({
      id: event.id,
      confirmedRsvpCount: 2,
      remainingCapacity: null,
    })
  })
})
