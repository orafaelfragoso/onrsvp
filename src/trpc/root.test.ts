import { createInnerTRPCContext } from './context'
import { appRouter } from './root'

describe('appRouter', () => {
  it('returns the health check payload', async () => {
    const caller = appRouter.createCaller(
      await createInnerTRPCContext({
        session: null,
      }),
    )

    const result = await caller.health.check()

    expect(result.status).toBe('ok')
    expect(result.authConfigured).toBe(true)
    expect(result.databaseConfigured).toBe(true)
  })

  it('keeps protected procedures behind auth while allowing public event lookups', async () => {
    const caller = appRouter.createCaller(
      await createInnerTRPCContext({
        session: null,
      }),
    )

    await expect(caller.events.list()).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    })

    await expect(
      caller.rsvps.getPublicEvent({
        shareSlug: 'missing-event',
      }),
    ).rejects.toMatchObject({
      code: 'NOT_FOUND',
    })
  })
})
