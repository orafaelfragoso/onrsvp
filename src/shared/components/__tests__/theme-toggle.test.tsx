// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'

import { ThemeToggle } from '@/shared/components/theme-toggle'

const setTheme = vi.fn()
const useThemeMock = vi.fn()

vi.mock('next-themes', () => ({
  useTheme: () => useThemeMock(),
}))

describe('ThemeToggle', () => {
  beforeEach(() => {
    setTheme.mockReset()
  })

  it('renders an unchecked switch when the resolved theme is light', () => {
    useThemeMock.mockReturnValue({
      resolvedTheme: 'light',
      setTheme,
    })

    render(<ThemeToggle />)

    expect(screen.getByRole('switch', { name: 'Dark mode' }).getAttribute('aria-checked')).toBe(
      'false',
    )
  })

  it('renders a checked switch when the resolved theme is dark', () => {
    useThemeMock.mockReturnValue({
      resolvedTheme: 'dark',
      setTheme,
    })

    render(<ThemeToggle variant="menu" />)

    expect(screen.getByRole('switch', { name: 'Dark mode' }).getAttribute('aria-checked')).toBe(
      'true',
    )
  })
})
