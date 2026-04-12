import { createInnerTRPCContext } from './context'
import { appRouter } from './root'

describe('appRouter', () => {
  it('returns the health check payload', async () => {
    const caller = appRouter.createCaller(
      await createInnerTRPCContext({
        headers: new Headers(),
        session: null,
      }),
    )

    const result = await caller.health.check()

    expect(result.status).toBe('ok')
    expect(result.authConfigured).toBe(true)
    expect(result.databaseConfigured).toBe(true)
  })
})
