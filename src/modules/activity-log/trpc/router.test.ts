import { ActivityAction } from '@prisma/client'

describe('activityLogRouter', () => {
  beforeEach(async () => {
    await resetDatabase()
  })

  it('lists event activity newest first for the organizer only', async () => {
    const organizer = await createUser()
    const otherOrganizer = await createUser()
    const event = await createEvent(organizer.id)
    const rsvp = await createRsvp(event.id)
    const olderLog = await createActivityLog(event.id, rsvp.id, {
      action: ActivityAction.RSVP_CONFIRMED,
    })
    const newerLog = await createActivityLog(event.id, rsvp.id, {
      action: ActivityAction.RSVP_CHECKED_IN,
    })
    const organizerCaller = await createCaller(organizer)
    const intruderCaller = await createCaller(otherOrganizer)

    const activityLogs = await organizerCaller.activityLog.listByEvent({
      eventId: event.id,
    })

    expect(activityLogs.map((activityLog) => activityLog.id)).toEqual([newerLog.id, olderLog.id])

    await expect(
      intruderCaller.activityLog.listByEvent({
        eventId: event.id,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})
