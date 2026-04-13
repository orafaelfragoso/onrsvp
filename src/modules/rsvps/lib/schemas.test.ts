import { submitRsvpSchema } from './schemas'

describe('rsvp schemas', () => {
  it('normalizes guest email input', () => {
    const result = submitRsvpSchema.parse({
      shareSlug: ' Launch-Party ',
      name: 'Ada Lovelace',
      email: '  ADA@Example.COM ',
    })

    expect(result).toMatchObject({
      shareSlug: 'launch-party',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    })
  })
})
