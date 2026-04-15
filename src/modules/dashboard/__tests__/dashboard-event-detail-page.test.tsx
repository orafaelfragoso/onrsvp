// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'

import { DashboardEventDetailPage } from '@/modules/dashboard/components/dashboard-event-detail-page'
import type { DashboardEventDetail } from '@/modules/dashboard/server/service'

const { router } = vi.hoisted(() => ({
  router: {
    refresh: vi.fn(),
  },
}))

vi.mock('@/modules/dashboard/components/event-check-in-drawer', () => ({
  EventCheckInDrawer: () => <button type="button">Check in guest</button>,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))

vi.mock('@/trpc/react', () => ({
  useTRPCClient: () => ({
    events: {
      create: {
        mutate: vi.fn(),
      },
      update: {
        mutate: vi.fn(),
      },
    },
  }),
}))

function buildDetail(overrides: Partial<DashboardEventDetail> = {}): DashboardEventDetail {
  return {
    event: {
      id: 'evt_1',
      organizerId: 'usr_1',
      title: 'Launch dinner',
      description: 'Invite-only product launch dinner.',
      startsAt: new Date('2026-06-10T19:00:00.000Z'),
      timezone: 'America/Sao_Paulo',
      location: 'Sao Paulo, SP',
      capacity: 20,
      shareSlug: 'launch-dinner-123456',
      createdAt: new Date('2026-05-01T12:00:00.000Z'),
      updatedAt: new Date('2026-05-02T12:00:00.000Z'),
      counts: {
        totalRsvps: 4,
        confirmedRsvps: 3,
        cancelledRsvps: 1,
        checkedInRsvps: 1,
      },
    },
    recentRsvps: [
      {
        id: 'rsvp_1',
        guestName: 'Ada Lovelace',
        guestEmail: 'ada@example.com',
        status: 'CONFIRMED',
        checkInCode: 'ABC123',
        checkedInAt: null,
        createdAt: new Date('2026-06-01T10:00:00.000Z'),
      },
    ],
    recentActivity: [
      {
        id: 'log_1',
        action: 'RSVP_CONFIRMED',
        actorType: 'ORGANIZER',
        createdAt: new Date('2026-06-01T11:00:00.000Z'),
        eventId: 'evt_1',
        eventTitle: 'Launch dinner',
        guestEmail: 'ada@example.com',
        guestName: 'Ada Lovelace',
      },
    ],
    ...overrides,
  }
}

describe('DashboardEventDetailPage', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders summary cards and backend-backed lists', () => {
    render(<DashboardEventDetailPage detail={buildDetail()} />)

    expect(screen.getByText('Launch dinner')).toBeTruthy()
    expect(screen.getByText('3/20')).toBeTruthy()
    expect(screen.getByText('4 total')).toBeTruthy()
    expect(screen.getByText('Ada Lovelace')).toBeTruthy()
    expect(screen.getAllByText('RSVP confirmed')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Check in guest' })).toBeTruthy()
  })

  it('renders empty states when there are no rsvps or activity', () => {
    render(
      <DashboardEventDetailPage
        detail={buildDetail({
          recentRsvps: [],
          recentActivity: [],
        })}
      />,
    )

    expect(screen.getByText('No RSVPs yet')).toBeTruthy()
    expect(screen.getByText('No activity yet')).toBeTruthy()
  })

  it('opens the edit drawer from the detail page', () => {
    render(<DashboardEventDetailPage detail={buildDetail()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Edit Event' }))

    expect(screen.getByText('Edit event')).toBeTruthy()
    expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('Launch dinner')
  })
})
