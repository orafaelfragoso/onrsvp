import { ActivityAction, RsvpStatus } from '@prisma/client'

import { prisma } from '@/shared/db/client'

describe('rsvpsRouter', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('creates a confirmed RSVP with a check-in code and activity log entry', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id, {
      shareSlug: 'launch-party',
    })
    const caller = await createCaller()

    const rsvp = await caller.rsvps.submit({
      shareSlug: event.shareSlug,
      name: 'Ada Lovelace',
      email: ' ADA@Example.com ',
    })

    expect(rsvp.status).toBe(RsvpStatus.CONFIRMED)
    expect(rsvp.guestEmail).toBe('ada@example.com')
    expect(rsvp.checkInCode).toMatch(/^[A-Z0-9]{6}$/)

    const activityLogs = await prisma.activityLog.findMany({
      where: {
        eventId: event.id,
      },
    })

    expect(activityLogs).toHaveLength(1)
    expect(activityLogs[0]).toMatchObject({
      action: ActivityAction.RSVP_CONFIRMED,
      rsvpId: rsvp.id,
    })
  })

  it('rejects duplicate confirmed RSVPs for the same email', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id, {
      shareSlug: 'launch-party',
    })
    const caller = await createCaller()

    await caller.rsvps.submit({
      shareSlug: event.shareSlug,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    })

    await expect(
      caller.rsvps.submit({
        shareSlug: event.shareSlug,
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('rejects duplicate RSVPs for the same email when the existing RSVP is cancelled', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id, {
      shareSlug: 'launch-party',
    })
    await createRsvp(event.id, {
      guestName: 'Grace Hopper',
      guestEmail: 'grace@example.com',
      status: RsvpStatus.CANCELLED,
      checkInCode: null,
    })
    const caller = await createCaller()

    await expect(
      caller.rsvps.submit({
        shareSlug: event.shareSlug,
        name: 'Grace Hopper',
        email: 'grace@example.com',
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('enforces capacity while allowing unlimited events when capacity is null', async () => {
    const organizer = await createUser()
    const fullEvent = await createEvent(organizer.id, {
      shareSlug: 'full-event',
      capacity: 1,
    })
    const unlimitedEvent = await createEvent(organizer.id, {
      shareSlug: 'unlimited-event',
      capacity: null,
    })
    const caller = await createCaller()

    await caller.rsvps.submit({
      shareSlug: fullEvent.shareSlug,
      name: 'First Guest',
      email: 'first@example.com',
    })

    await expect(
      caller.rsvps.submit({
        shareSlug: fullEvent.shareSlug,
        name: 'Second Guest',
        email: 'second@example.com',
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' })

    await expect(
      caller.rsvps.submit({
        shareSlug: unlimitedEvent.shareSlug,
        name: 'First Unlimited Guest',
        email: 'one@example.com',
      }),
    ).resolves.toMatchObject({ status: RsvpStatus.CONFIRMED })

    await expect(
      caller.rsvps.submit({
        shareSlug: unlimitedEvent.shareSlug,
        name: 'Second Unlimited Guest',
        email: 'two@example.com',
      }),
    ).resolves.toMatchObject({ status: RsvpStatus.CONFIRMED })
  })

  it('lists RSVPs only for the organizer-owned event', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const event = await createEvent(organizer.id)
    const otherEvent = await createEvent(otherOrganizer.id)
    await createRsvp(event.id)
    await createRsvp(otherEvent.id)
    const organizerCaller = await createCaller(organizer)
    const intruderCaller = await createCaller(otherOrganizer)

    const rsvps = await organizerCaller.rsvps.listByEvent({
      eventId: event.id,
    })

    expect(rsvps).toHaveLength(1)
    expect(rsvps[0].eventId).toBe(event.id)

    await expect(
      intruderCaller.rsvps.listByEvent({
        eventId: event.id,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('checks in an RSVP once and appends an activity log row', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id)
    const rsvp = await createRsvp(event.id)
    const caller = await createCaller(organizer)

    const checkedInRsvp = await caller.rsvps.checkIn({
      eventId: event.id,
      rsvpId: rsvp.id,
    })

    expect(checkedInRsvp.checkedInAt).toBeInstanceOf(Date)

    const activityLogs = await prisma.activityLog.findMany({
      where: {
        eventId: event.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    expect(activityLogs[0]?.action).toBe(ActivityAction.RSVP_CHECKED_IN)

    await expect(
      caller.rsvps.checkIn({
        eventId: event.id,
        rsvpId: rsvp.id,
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('keeps a used check-in code invalid after the RSVP is cancelled', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id)
    const checkedInRsvp = await createRsvp(event.id, {
      checkInCode: 'USED12',
      checkedInAt: new Date('2026-06-01T18:30:00.000Z'),
    })
    const caller = await createCaller(organizer)

    const cancelledRsvp = await caller.rsvps.cancel({
      eventId: event.id,
      rsvpId: checkedInRsvp.id,
    })

    expect(cancelledRsvp.status).toBe(RsvpStatus.CANCELLED)
    expect(cancelledRsvp.checkInCode).toBe('USED12')
    expect(cancelledRsvp.checkedInAt).toBeNull()

    await expect(
      caller.rsvps.checkInByCode({
        eventId: event.id,
        checkInCode: 'USED12',
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })
  })

  it('checks in by code when the event and code match', async () => {
    const organizer = await createUser()
    const event = await createEvent(organizer.id)
    const rsvp = await createRsvp(event.id, {
      checkInCode: 'ABC123',
    })
    const caller = await createCaller(organizer)

    const checkedInRsvp = await caller.rsvps.checkInByCode({
      eventId: event.id,
      checkInCode: 'abc123',
    })

    expect(checkedInRsvp.id).toBe(rsvp.id)
    expect(checkedInRsvp.checkedInAt).toBeInstanceOf(Date)
  })

  it('rejects wrong codes, cancelled RSVPs, already checked-in RSVPs, and foreign organizer check-ins', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const event = await createEvent(organizer.id)
    const cancelledRsvp = await createRsvp(event.id, {
      status: RsvpStatus.CANCELLED,
      checkInCode: null,
    })
    const checkedInRsvp = await createRsvp(event.id, {
      checkInCode: 'DONE12',
      checkedInAt: new Date('2026-06-01T18:30:00.000Z'),
    })
    const activeRsvp = await createRsvp(event.id, {
      checkInCode: 'LIVE12',
    })
    const organizerCaller = await createCaller(organizer)
    const intruderCaller = await createCaller(otherOrganizer)

    await expect(
      organizerCaller.rsvps.checkInByCode({
        eventId: event.id,
        checkInCode: 'WRONG1',
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })

    await expect(
      organizerCaller.rsvps.checkIn({
        eventId: event.id,
        rsvpId: cancelledRsvp.id,
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })

    await expect(
      organizerCaller.rsvps.checkIn({
        eventId: event.id,
        rsvpId: checkedInRsvp.id,
      }),
    ).rejects.toMatchObject({ code: 'CONFLICT' })

    await expect(
      intruderCaller.rsvps.checkIn({
        eventId: event.id,
        rsvpId: activeRsvp.id,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})
