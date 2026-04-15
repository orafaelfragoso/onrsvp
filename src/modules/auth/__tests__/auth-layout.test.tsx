const redirectMock = vi.fn()
const getOptionalUserMock = vi.fn()

vi.mock('next/navigation', () => ({
  redirect: redirectMock,
}))

vi.mock('@/modules/auth/server/guards', () => ({
  getOptionalUser: getOptionalUserMock,
}))

describe('AuthLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects signed-in users to the dashboard', async () => {
    getOptionalUserMock.mockResolvedValue({
      id: 'user_123',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    })

    const { default: AuthLayout } = await import('@/app/auth/layout')

    await AuthLayout({
      children: <div>Auth</div>,
    })

    expect(redirectMock).toHaveBeenCalledWith('/dashboard')
  })

  it('renders auth content for signed-out users', async () => {
    getOptionalUserMock.mockResolvedValue(null)

    const { default: AuthLayout } = await import('@/app/auth/layout')
    const result = await AuthLayout({
      children: <div>Auth</div>,
    })

    expect(redirectMock).not.toHaveBeenCalled()
    expect(result).toMatchObject({
      props: {
        children: <div>Auth</div>,
      },
    })
  })
})
