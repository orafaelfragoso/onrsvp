// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'

import { NavUser } from '@/shared/components/nav-user'
import { SidebarProvider } from '@/shared/components/ui/sidebar'

const setTheme = vi.fn()
const signOut = vi.fn()
const useThemeMock = vi.fn()

vi.mock('next-themes', () => ({
  useTheme: () => useThemeMock(),
}))

vi.mock('@/modules/auth/hooks/use-sign-out', () => ({
  useSignOut: () => ({
    signOut,
    isPending: false,
  }),
}))

describe('NavUser', () => {
  beforeEach(() => {
    setTheme.mockReset()
    signOut.mockReset()
    useThemeMock.mockReturnValue({
      resolvedTheme: 'light',
      setTheme,
    })
  })

  it('renders the theme switch in the user dropdown and keeps sign out available', async () => {
    render(
      <SidebarProvider>
        <NavUser
          user={{
            id: 'usr_123',
            name: 'Ada Lovelace',
            email: 'ada@example.com',
            emailVerified: true,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
            updatedAt: new Date('2026-01-01T00:00:00.000Z'),
            image: null,
          }}
        />
      </SidebarProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: /ada lovelace/i }))

    const themeSwitch = await screen.findByRole('switch', { name: 'Dark mode' })

    expect(themeSwitch.getAttribute('aria-checked')).toBe('false')
    expect(screen.getByText('Sign out')).toBeTruthy()

    fireEvent.click(themeSwitch)

    expect(setTheme).toHaveBeenCalledWith('dark')
  })
})
