import { ActivityAction, RsvpStatus } from '@prisma/client'

import { prisma } from '@/shared/db/client'

import {
  getDashboardEventDetail,
  getDashboardEventEditorData,
  getDashboardOverview,
} from './service'

describe('dashboard service', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('aggregates overview metrics and limits upcoming events to future owned events', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const pastEvent = await createEvent(organizer.id, {
      title: 'Past event',
      startsAt: new Date('2026-05-01T18:00:00.000Z'),
    })
    const upcomingEvent = await createEvent(organizer.id, {
      title: 'Upcoming event',
      startsAt: new Date('2026-06-10T18:00:00.000Z'),
      capacity: 12,
    })
    const laterEvent = await createEvent(organizer.id, {
      title: 'Later event',
      startsAt: new Date('2026-06-15T18:00:00.000Z'),
    })
    await createEvent(otherOrganizer.id, {
      title: 'Other organizer',
      startsAt: new Date('2026-06-11T18:00:00.000Z'),
    })

    await createRsvp(upcomingEvent.id)
    await createRsvp(upcomingEvent.id, {
      guestEmail: 'cancelled@example.com',
      status: RsvpStatus.CANCELLED,
      checkInCode: null,
    })
    await createRsvp(laterEvent.id, {
      guestEmail: 'checked-in@example.com',
      checkedInAt: new Date('2026-06-15T18:30:00.000Z'),
    })
    await createRsvp(pastEvent.id)

    const overview = await getDashboardOverview(
      prisma,
      organizer.id,
      new Date('2026-06-01T00:00:00.000Z'),
    )

    expect(overview.metrics).toEqual({
      upcomingEventCount: 2,
      totalRsvpCount: 4,
      confirmedRsvpCount: 3,
      checkedInCount: 1,
    })
    expect(overview.upcomingEvents.map(({ id }) => id)).toEqual([upcomingEvent.id, laterEvent.id])
    expect(overview.upcomingEvents[0]).toMatchObject({
      id: upcomingEvent.id,
      confirmedCount: 1,
      remainingCapacity: 11,
    })
  })

  it('returns recent activity newest first across owned events only', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const firstEvent = await createEvent(organizer.id, {
      title: 'First event',
    })
    const secondEvent = await createEvent(organizer.id, {
      title: 'Second event',
    })
    const outsiderEvent = await createEvent(otherOrganizer.id, {
      title: 'Outside event',
    })
    const firstRsvp = await createRsvp(firstEvent.id)
    const secondRsvp = await createRsvp(secondEvent.id)
    await createActivityLog(outsiderEvent.id, null, {
      createdAt: new Date('2026-06-03T10:00:00.000Z'),
    })
    const olderLog = await createActivityLog(firstEvent.id, firstRsvp.id, {
      action: ActivityAction.RSVP_CONFIRMED,
      createdAt: new Date('2026-06-01T10:00:00.000Z'),
    })
    const newerLog = await createActivityLog(secondEvent.id, secondRsvp.id, {
      action: ActivityAction.RSVP_CHECKED_IN,
      createdAt: new Date('2026-06-02T10:00:00.000Z'),
    })

    const overview = await getDashboardOverview(
      prisma,
      organizer.id,
      new Date('2026-06-01T00:00:00.000Z'),
    )

    expect(overview.recentActivity.map(({ id }) => id)).toEqual([newerLog.id, olderLog.id])
    expect(overview.recentActivity.map(({ eventTitle }) => eventTitle)).toEqual([
      'Second event',
      'First event',
    ])
  })

  it('returns event detail data and null for unauthorized editor access', async () => {
    const organizer = await createUser()
    const intruder = await createUser()
    const event = await createEvent(organizer.id, {
      title: 'Launch dinner',
      capacity: 8,
    })
    const confirmedRsvp = await createRsvp(event.id)
    await createRsvp(event.id, {
      guestEmail: 'cancelled@example.com',
      status: RsvpStatus.CANCELLED,
      checkInCode: null,
    })
    const activityLog = await createActivityLog(event.id, confirmedRsvp.id, {
      action: ActivityAction.RSVP_CONFIRMED,
      createdAt: new Date('2026-06-02T10:00:00.000Z'),
    })

    const detail = await getDashboardEventDetail(prisma, organizer.id, event.id)
    const intruderEditor = await getDashboardEventEditorData(prisma, intruder.id, event.id)

    expect(detail).not.toBeNull()
    expect(detail?.event.counts).toEqual({
      totalRsvps: 2,
      confirmedRsvps: 1,
      cancelledRsvps: 1,
      checkedInRsvps: 0,
    })
    expect(detail?.recentActivity[0]?.id).toBe(activityLog.id)
    expect(intruderEditor).toBeNull()
  })
})
