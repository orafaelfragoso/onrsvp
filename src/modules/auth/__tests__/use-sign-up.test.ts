// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from '@testing-library/react'

import { useSignUp } from '@/modules/auth/hooks/use-sign-up'

const { router, signUpEmailMock } = vi.hoisted(() => ({
  router: {
    replace: vi.fn(),
    refresh: vi.fn(),
  },
  signUpEmailMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))

vi.mock('@/modules/auth/lib/auth-client', () => ({
  authClient: {
    signIn: {
      email: vi.fn(),
    },
    signUp: {
      email: signUpEmailMock,
    },
    signOut: vi.fn(),
    useSession: vi.fn(),
  },
}))

describe('useSignUp', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('redirects on a successful sign up', async () => {
    signUpEmailMock.mockResolvedValueOnce({ error: null })

    const { result } = renderHook(() => useSignUp())

    await act(async () => {
      await result.current.signUp({
        name: 'Alex Morgan',
        email: 'alex@onrsvp.com',
        password: 'password123',
        confirmPassword: 'password123',
        callbackURL: '/dashboard',
      })
    })

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/dashboard')
      expect(router.refresh).toHaveBeenCalledTimes(1)
    })
  })

  it('shows the duplicate email message when sign up fails', async () => {
    signUpEmailMock.mockResolvedValueOnce({
      error: { code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' },
    })

    const { result } = renderHook(() => useSignUp())

    await act(async () => {
      await result.current.signUp({
        name: 'Alex Morgan',
        email: 'alex@onrsvp.com',
        password: 'password123',
        confirmPassword: 'password123',
      })
    })

    await waitFor(() => {
      expect(result.current.error).toBe('An account with this email already exists.')
    })
  })

  it('prevents duplicate submissions while pending', async () => {
    let resolveRequest: ((value: { error: null }) => void) | undefined

    signUpEmailMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve
        }),
    )

    const { result } = renderHook(() => useSignUp())

    const requests: Promise<unknown>[] = []

    await act(async () => {
      requests.push(
        result.current.signUp({
          name: 'Alex Morgan',
          email: 'alex@onrsvp.com',
          password: 'password123',
          confirmPassword: 'password123',
        }),
      )
      requests.push(
        result.current.signUp({
          name: 'Alex Morgan',
          email: 'alex@onrsvp.com',
          password: 'password123',
          confirmPassword: 'password123',
        }),
      )
    })

    expect(signUpEmailMock).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(result.current.isPending).toBe(true)
    })

    resolveRequest?.({ error: null })

    await act(async () => {
      await Promise.all(requests)
    })
  })
})
