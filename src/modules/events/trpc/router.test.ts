import { prisma } from '@/shared/db/client'

describe('eventsRouter', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('lists only caller-owned events with RSVP aggregates', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const organizerEvent = await createEvent(organizer.id, {
      startsAt: new Date('2026-06-01T18:00:00.000Z'),
    })
    await createEvent(otherOrganizer.id, {
      startsAt: new Date('2026-05-01T18:00:00.000Z'),
    })
    await createRsvp(organizerEvent.id)
    await createRsvp(organizerEvent.id, {
      checkedInAt: new Date('2026-06-01T18:30:00.000Z'),
      checkInCode: 'CHK900',
    })

    const caller = await createCaller(organizer)
    const events = await caller.events.list()

    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({
      id: organizerEvent.id,
      organizerId: organizer.id,
      rsvpCount: 2,
      confirmedCount: 2,
      checkedInCount: 1,
    })
  })

  it('creates events owned by the caller', async () => {
    const organizer = await createUser()
    const caller = await createCaller(organizer)

    const createdEvent = await caller.events.create({
      title: 'Founders Dinner',
      description: 'An invite-only dinner',
      startsAt: new Date('2026-07-01T19:00:00.000Z'),
      timezone: 'America/Sao_Paulo',
      location: 'Rooftop',
      capacity: 24,
    })

    expect(createdEvent.organizerId).toBe(organizer.id)
    expect(createdEvent.shareSlug).toMatch(/^founders-dinner-/)
  })

  it('returns not found for another user on get, update, and delete', async () => {
    const organizer = await createUser()
    const intruder = await createUser()
    const event = await createEvent(organizer.id)
    const caller = await createCaller(intruder)

    await expect(
      caller.events.getById({
        eventId: event.id,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })

    await expect(
      caller.events.update({
        eventId: event.id,
        title: 'Updated',
        description: 'Updated description',
        startsAt: new Date('2026-08-01T19:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Updated venue',
        capacity: null,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })

    await expect(
      caller.events.delete({
        eventId: event.id,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('deletes events and cascades related RSVPs and activity logs', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id)
    const rsvp = await createRsvp(event.id)
    await createActivityLog(event.id, rsvp.id)
    const caller = await createCaller(organizer)

    await caller.events.delete({
      eventId: event.id,
    })

    expect(await prisma.event.count()).toBe(0)
    expect(await prisma.rsvp.count()).toBe(0)
    expect(await prisma.activityLog.count()).toBe(0)
  })
})
