import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'

export const DEFAULT_EVENT_TIMEZONE = 'America/Sao_Paulo'

const FALLBACK_EVENT_TIMEZONES = [DEFAULT_EVENT_TIMEZONE, 'UTC'] as const

export function isValidEventTimeZone(timezone: string) {
  try {
    Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
    })

    return true
  } catch {
    return false
  }
}

export function getEventTimeZoneOptions() {
  if ('supportedValuesOf' in Intl && typeof Intl.supportedValuesOf === 'function') {
    return Array.from(
      new Set([
        DEFAULT_EVENT_TIMEZONE,
        ...Intl.supportedValuesOf('timeZone').filter(isValidEventTimeZone),
      ]),
    )
  }

  return [...FALLBACK_EVENT_TIMEZONES]
}

export function getBrowserEventTimeZone() {
  if (typeof window === 'undefined') {
    return DEFAULT_EVENT_TIMEZONE
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

  return timeZone && isValidEventTimeZone(timeZone) ? timeZone : DEFAULT_EVENT_TIMEZONE
}

export function normalizeEventStartsAtInput(startsAt: Date | string, timezone: string) {
  if (startsAt instanceof Date) {
    return startsAt
  }

  return fromZonedTime(startsAt.trim(), timezone)
}

export function formatEventDateTime(startsAt: Date, timezone: string) {
  return formatInTimeZone(startsAt, timezone, "MMMM d, yyyy 'at' h:mm a")
}

export function formatEventDateTimeInputValue(startsAt: Date, timezone: string) {
  return formatInTimeZone(startsAt, timezone, "yyyy-MM-dd'T'HH:mm")
}
