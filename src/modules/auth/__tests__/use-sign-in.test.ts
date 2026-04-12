// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

import { useSignIn } from '@/modules/auth/hooks/use-sign-in'

const { router, signInEmailMock } = vi.hoisted(() => ({
  router: {
    replace: vi.fn(),
    refresh: vi.fn(),
  },
  signInEmailMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))

vi.mock('@/modules/auth/lib/auth-client', () => ({
  authClient: {
    signIn: {
      email: signInEmailMock,
    },
    signUp: {
      email: vi.fn(),
    },
    signOut: vi.fn(),
    useSession: vi.fn(),
  },
}))

describe('useSignIn', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('redirects on a successful sign in', async () => {
    signInEmailMock.mockResolvedValueOnce({ error: null })

    const { result } = renderHook(() => useSignIn())

    await act(async () => {
      await result.current.signIn({
        email: 'alex@onrsvp.com',
        password: 'password123',
        rememberMe: true,
        callbackURL: '/dashboard/events/new',
      })
    })

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/dashboard/events/new')
      expect(router.refresh).toHaveBeenCalledTimes(1)
    })
  })

  it('stores a friendly error when authentication fails', async () => {
    signInEmailMock.mockResolvedValueOnce({
      error: { code: 'INVALID_EMAIL_OR_PASSWORD' },
    })

    const { result } = renderHook(() => useSignIn())

    await act(async () => {
      await result.current.signIn({
        email: 'alex@onrsvp.com',
        password: 'password123',
        rememberMe: true,
      })
    })

    await waitFor(() => {
      expect(result.current.error).toBe('Invalid email or password.')
    })
  })

  it('prevents duplicate submissions while pending', async () => {
    let resolveRequest: ((value: { error: null }) => void) | undefined

    signInEmailMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve
        }),
    )

    const { result } = renderHook(() => useSignIn())

    const requests: Promise<unknown>[] = []

    await act(async () => {
      requests.push(
        result.current.signIn({
          email: 'alex@onrsvp.com',
          password: 'password123',
          rememberMe: true,
        }),
      )
      requests.push(
        result.current.signIn({
          email: 'alex@onrsvp.com',
          password: 'password123',
          rememberMe: true,
        }),
      )
    })

    expect(signInEmailMock).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(result.current.isPending).toBe(true)
    })

    resolveRequest?.({ error: null })

    await act(async () => {
      await Promise.all(requests)
    })
  })
})
