import { createEventSchema, updateEventSchema } from './schemas'

describe('event schemas', () => {
  it('accepts valid create and update payloads', () => {
    const startsAt = new Date('2026-06-01T18:00:00.000Z')

    expect(
      createEventSchema.parse({
        title: 'Launch Party',
        description: 'Celebrate the release',
        startsAt,
        timezone: 'America/Sao_Paulo',
        location: 'Main Hall',
        capacity: 50,
      }),
    ).toMatchObject({
      title: 'Launch Party',
      description: 'Celebrate the release',
      startsAt,
      timezone: 'America/Sao_Paulo',
      location: 'Main Hall',
      capacity: 50,
    })

    expect(
      updateEventSchema.parse({
        eventId: 'evt_123',
        title: 'Launch Party',
        description: 'Celebrate the release',
        startsAt,
        timezone: 'America/Sao_Paulo',
        location: 'Main Hall',
        capacity: null,
      }),
    ).toMatchObject({
      eventId: 'evt_123',
      capacity: null,
    })
  })

  it('rejects blank required fields', () => {
    const result = createEventSchema.safeParse({
      title: '   ',
      description: '   ',
      startsAt: new Date('2026-06-01T18:00:00.000Z'),
      timezone: 'America/Sao_Paulo',
      location: '   ',
      capacity: null,
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual(
      expect.arrayContaining(['title', 'description', 'location']),
    )
  })

  it('rejects non-positive capacity values', () => {
    expect(
      createEventSchema.safeParse({
        title: 'Launch Party',
        description: 'Celebrate the release',
        startsAt: new Date('2026-06-01T18:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Main Hall',
        capacity: 0,
      }).success,
    ).toBe(false)

    expect(
      createEventSchema.safeParse({
        title: 'Launch Party',
        description: 'Celebrate the release',
        startsAt: new Date('2026-06-01T18:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Main Hall',
        capacity: -5,
      }).success,
    ).toBe(false)
  })

  it('converts datetime-local strings into UTC using the provided time zone', () => {
    expect(
      createEventSchema
        .parse({
          title: 'Launch Party',
          description: 'Celebrate the release',
          startsAt: '2026-06-01T18:00',
          timezone: 'America/Sao_Paulo',
          location: 'Main Hall',
          capacity: 50,
        })
        .startsAt.toISOString(),
    ).toBe('2026-06-01T21:00:00.000Z')
  })
})
