// @vitest-environment jsdom

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { DashboardEventsTable } from '@/modules/dashboard/components/dashboard-events-table'
import type { DashboardEventsListItem } from '@/modules/dashboard/server/service'

const { deleteMock, router } = vi.hoisted(() => ({
  deleteMock: vi.fn(),
  router: {
    refresh: vi.fn(),
  },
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
  useRouter: () => router,
}))

vi.mock('@/trpc/react', () => ({
  useTRPCClient: () => ({
    events: {
      delete: {
        mutate: deleteMock,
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

describe('DashboardEventsTable', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders real table rows and derived statuses', () => {
    render(
      <DashboardEventsTable
        initialEvents={[
          buildEvent({
            id: 'evt_open',
            capacity: null,
          }),
          buildEvent({
            id: 'evt_full',
            confirmedCount: 20,
          }),
          buildEvent({
            id: 'evt_past',
            startsAt: new Date('2026-05-01T19:00:00.000Z'),
          }),
        ]}
        now="2026-06-01T00:00:00.000Z"
      />,
    )

    expect(screen.getAllByText('Launch dinner')).toHaveLength(3)
    expect(screen.getAllByText('Open guest list')).toHaveLength(2)
    expect(screen.getByText('Full')).toBeTruthy()
    expect(screen.getByText('Past')).toBeTruthy()
  })

  it('opens an alert dialog and deletes the row on success', async () => {
    deleteMock.mockResolvedValueOnce({
      success: true,
    })

    render(<DashboardEventsTable initialEvents={[buildEvent()]} now="2026-06-01T00:00:00.000Z" />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(screen.getByText('Delete event?')).toBeTruthy()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Delete event' }))
    })

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalledWith({
        eventId: 'evt_1',
      })
      expect(router.refresh).toHaveBeenCalledTimes(1)
      expect(screen.queryByText('Launch dinner')).toBeNull()
    })
  })

  it('shows an inline alert when delete fails', async () => {
    deleteMock.mockRejectedValueOnce(new Error('Delete failed.'))

    render(<DashboardEventsTable initialEvents={[buildEvent()]} now="2026-06-01T00:00:00.000Z" />)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Delete event' }))
    })

    await waitFor(() => {
      expect(screen.getByText('Delete failed.')).toBeTruthy()
    })
  })

  it('renders fresh rows when server props change', () => {
    const { rerender } = render(
      <DashboardEventsTable initialEvents={[buildEvent()]} now="2026-06-01T00:00:00.000Z" />,
    )

    rerender(
      <DashboardEventsTable
        initialEvents={[
          buildEvent({
            id: 'evt_2',
            title: 'Investor breakfast',
          }),
        ]}
        now="2026-06-01T00:00:00.000Z"
      />,
    )

    expect(screen.queryByText('Launch dinner')).toBeNull()
    expect(screen.getByText('Investor breakfast')).toBeTruthy()
  })
})
