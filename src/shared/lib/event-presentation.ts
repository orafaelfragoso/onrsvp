import { format } from 'date-fns'

export function formatEventDateTime(startsAt: Date) {
  return format(startsAt, "MMMM d, yyyy 'at' h:mm a")
}

export function formatRemainingCapacity(remainingCapacity: number | null) {
  if (remainingCapacity === null) {
    return 'Open guest list'
  }

  if (remainingCapacity === 0) {
    return 'Fully booked'
  }

  return remainingCapacity === 1 ? '1 seat left' : `${remainingCapacity} seats left`
}

export function formatCapacitySummary(
  confirmedRsvpCount: number,
  capacity: number | null,
  remainingCapacity: number | null,
) {
  if (capacity === null) {
    return `${confirmedRsvpCount} confirmed · Open guest list`
  }

  if (remainingCapacity === 0) {
    return `${confirmedRsvpCount} of ${capacity} confirmed · Full`
  }

  return `${confirmedRsvpCount} of ${capacity} confirmed`
}
