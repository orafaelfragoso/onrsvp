const headersMock = vi.fn()
const getSessionMock = vi.fn()

vi.mock('next/headers', () => ({
  headers: headersMock,
}))

vi.mock('@/modules/auth/server/auth', () => ({
  auth: {
    api: {
      getSession: getSessionMock,
    },
  },
}))

describe('getAuthSession', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('returns null when no session exists', async () => {
    const requestHeaders = new Headers()

    headersMock.mockResolvedValue(requestHeaders)
    getSessionMock.mockResolvedValueOnce(null)

    const { getAuthSession } = await import('@/modules/auth/server/session')

    await expect(getAuthSession()).resolves.toBeNull()
  })

  it('returns the current user and session when one exists', async () => {
    const requestHeaders = new Headers()
    const session = {
      session: {
        id: 'session_123',
        userId: 'user_123',
        expiresAt: new Date('2026-01-01T00:00:00.000Z'),
        token: 'token_123',
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
      },
      user: {
        id: 'user_123',
        email: 'alex@onrsvp.com',
        name: 'Alex Morgan',
        emailVerified: false,
        createdAt: new Date('2025-01-01T00:00:00.000Z'),
        updatedAt: new Date('2025-01-01T00:00:00.000Z'),
      },
    }

    headersMock.mockResolvedValue(requestHeaders)
    getSessionMock.mockResolvedValueOnce(session)

    const { getAuthSession } = await import('@/modules/auth/server/session')

    await expect(getAuthSession()).resolves.toEqual(session)
  })

  it('passes the request headers through to Better Auth', async () => {
    const requestHeaders = new Headers({
      cookie: 'better-auth.session_token=test',
    })

    headersMock.mockResolvedValue(requestHeaders)
    getSessionMock.mockResolvedValueOnce(null)

    const { getAuthSession } = await import('@/modules/auth/server/session')

    await getAuthSession()

    expect(headersMock).toHaveBeenCalledTimes(1)
    expect(getSessionMock).toHaveBeenCalledWith({
      headers: requestHeaders,
    })
  })
})
