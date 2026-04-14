import { ActivityAction, ActivityActorType, RsvpStatus } from '@prisma/client'
import { formatDistanceToNowStrict } from 'date-fns'

export type DashboardEventStatus = 'Past' | 'Full' | 'Open guest list' | 'Scheduled'

export function getDashboardEventStatus(
  event: {
    startsAt: Date
    capacity: number | null
    confirmedCount: number
  },
  now: Date,
): DashboardEventStatus {
  if (event.startsAt < now) {
    return 'Past'
  }

  if (event.capacity === null) {
    return 'Open guest list'
  }

  if (event.confirmedCount >= event.capacity) {
    return 'Full'
  }

  return 'Scheduled'
}

export function formatCapacityValue(capacity: number | null) {
  return capacity === null ? 'Open guest list' : `${capacity} seats`
}

export function formatRelativeDate(date: Date) {
  return formatDistanceToNowStrict(date, {
    addSuffix: true,
  })
}

export function formatActivityAction(action: ActivityAction) {
  switch (action) {
    case ActivityAction.RSVP_CONFIRMED:
      return 'RSVP confirmed'
    case ActivityAction.RSVP_CANCELLED:
      return 'RSVP cancelled'
    case ActivityAction.RSVP_CHECKED_IN:
      return 'Guest checked in'
    default:
      return action
  }
}

export function formatActivityActor(actorType: ActivityActorType) {
  switch (actorType) {
    case ActivityActorType.GUEST:
      return 'Guest'
    case ActivityActorType.ORGANIZER:
      return 'Organizer'
    case ActivityActorType.SYSTEM:
      return 'System'
    default:
      return actorType
  }
}

export function formatRsvpStatus(status: RsvpStatus) {
  switch (status) {
    case RsvpStatus.CONFIRMED:
      return 'Confirmed'
    case RsvpStatus.CANCELLED:
      return 'Cancelled'
    default:
      return status
  }
}
