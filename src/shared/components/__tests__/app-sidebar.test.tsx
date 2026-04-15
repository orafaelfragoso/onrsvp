// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'

import { AppSidebar } from '@/shared/components/app-sidebar'
import { SidebarProvider } from '@/shared/components/ui/sidebar'

const { usePathnameMock } = vi.hoisted(() => ({
  usePathnameMock: vi.fn(),
}))

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => usePathnameMock(),
}))

vi.mock('@/shared/components/nav-user', () => ({
  NavUser: () => <div data-testid="nav-user" />,
}))

describe('AppSidebar', () => {
  beforeEach(() => {
    usePathnameMock.mockReturnValue('/dashboard')
  })

  it('groups product navigation and keeps the brand block static', () => {
    const { container } = render(
      <SidebarProvider>
        <AppSidebar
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

    expect(screen.getByText('Product')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Events' })).toBeTruthy()

    const brandName = screen.getByText('OnRSVP')

    expect(brandName.closest('a')).toBeNull()
    expect(brandName.closest('button')).toBeNull()

    const homeLink = screen.getByRole('link', { name: 'Home' })
    const eventsLink = screen.getByRole('link', { name: 'Events' })

    expect(homeLink.closest('[data-active]')).toBeTruthy()
    expect(eventsLink.closest('[data-active]')).toBeNull()

    expect(container.querySelector('[data-testid="nav-user"]')).toBeTruthy()
  })
})
