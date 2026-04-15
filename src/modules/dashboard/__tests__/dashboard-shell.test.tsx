// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'

import { DashboardBreadcrumbSetter } from '@/modules/dashboard/components/dashboard-breadcrumbs'
import { DashboardEventsTable } from '@/modules/dashboard/components/dashboard-events-table'
import { DashboardShell } from '@/modules/dashboard/components/dashboard-shell'
import type { DashboardEventsListItem } from '@/modules/dashboard/server/service'

const { createMock, deleteMock, pathname, router, updateMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  deleteMock: vi.fn(),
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
      delete: {
        mutate: deleteMock,
      },
      update: {
        mutate: updateMock,
      },
    },
  }),
}))

function buildEvent(overrides: Partial<DashboardEventsListItem> = {}): DashboardEventsListItem {
  return {
    id: 'evt_1',
    organizerId: 'usr_1',
    title: 'Launch dinner',
    description: 'Invite-only dinner.',
    startsAt: new Date('2026-06-10T19:00:00.000Z'),
    timezone: 'America/Sao_Paulo',
    location: 'Sao Paulo, SP',
    capacity: 20,
    shareSlug: 'launch-dinner-123456',
    createdAt: new Date('2026-05-01T12:00:00.000Z'),
    updatedAt: new Date('2026-05-02T12:00:00.000Z'),
    rsvpCount: 6,
    confirmedCount: 4,
    checkedInCount: 2,
    ...overrides,
  }
}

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

  it('renders event detail breadcrumbs with the event name', () => {
    pathname.current = '/dashboard/events/evt_1'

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
        <DashboardBreadcrumbSetter
          items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'Events', href: '/dashboard/events' },
            { label: 'Launch dinner' },
          ]}
        />
        <div>Event detail content</div>
      </DashboardShell>,
    )

    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Events' })).toBeTruthy()
    expect(screen.getByText('Launch dinner')).toBeTruthy()
  })

  it('shows the event name in the breadcrumb during optimistic navigation to detail', () => {
    const { rerender } = render(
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
        <DashboardEventsTable initialEvents={[buildEvent()]} now="2026-06-01T00:00:00.000Z" />
      </DashboardShell>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'View' }))

    pathname.current = '/dashboard/events/evt_1'

    rerender(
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
        <div>Loading event detail...</div>
      </DashboardShell>,
    )

    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Events' })).toBeTruthy()
    expect(screen.getByText('Launch dinner')).toBeTruthy()
  })
})
