import {
  formatEventDateTime,
  formatEventDateTimeInputValue,
  normalizeEventStartsAtInput,
} from './event-time'

describe('event-time', () => {
  it('formats stored instants in the provided event time zone', () => {
    expect(formatEventDateTime(new Date('2026-06-10T22:00:00.000Z'), 'America/Sao_Paulo')).toBe(
      'June 10, 2026 at 7:00 PM',
    )
  })

  it('roundtrips a datetime-local value through the provided time zone', () => {
    const startsAt = normalizeEventStartsAtInput('2026-06-10T19:00', 'America/Sao_Paulo')

    expect(startsAt.toISOString()).toBe('2026-06-10T22:00:00.000Z')
    expect(formatEventDateTimeInputValue(startsAt, 'America/Sao_Paulo')).toBe('2026-06-10T19:00')
  })
})
