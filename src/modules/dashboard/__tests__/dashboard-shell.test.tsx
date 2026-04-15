// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'

import { DashboardShell } from '@/modules/dashboard/components/dashboard-shell'

const { createMock, pathname, router, updateMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  pathname: {
    current: '/dashboard/events',
  },
  router: {
    refresh: vi.fn(),
  },
  updateMock: vi.fn(),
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
  usePathname: () => pathname.current,
  useRouter: () => router,
}))

vi.mock('@/shared/components/app-sidebar', () => ({
  AppSidebar: () => <div>Sidebar</div>,
}))

vi.mock('@/trpc/react', () => ({
  useTRPCClient: () => ({
    events: {
      create: {
        mutate: createMock,
      },
      update: {
        mutate: updateMock,
      },
    },
  }),
}))

describe('DashboardShell', () => {
  afterEach(() => {
    pathname.current = '/dashboard/events'
    vi.clearAllMocks()
  })

  it('opens the create event drawer on the events page', () => {
    render(
      <DashboardShell
        user={{
          id: 'usr_1',
          email: 'host@example.com',
          name: 'Host',
          image: null,
          emailVerified: true,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          updatedAt: new Date('2026-01-01T00:00:00.000Z'),
        }}
      >
        <div>Events content</div>
      </DashboardShell>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(screen.getByRole('heading', { name: 'Create event' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Create event' })).toBeTruthy()
  })

  it('hides the create event action outside the events page', () => {
    pathname.current = '/dashboard'

    render(
      <DashboardShell
        user={{
          id: 'usr_1',
          email: 'host@example.com',
          name: 'Host',
          image: null,
          emailVerified: true,
          createdAt: new Date('2026-01-01T00:00:00.000Z'),
          updatedAt: new Date('2026-01-01T00:00:00.000Z'),
        }}
      >
        <div>Overview content</div>
      </DashboardShell>,
    )

    expect(screen.queryByRole('button', { name: 'Create Event' })).toBeNull()
  })
})
