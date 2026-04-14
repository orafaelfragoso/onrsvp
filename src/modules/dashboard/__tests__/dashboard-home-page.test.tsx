// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'

import { DashboardHomePage } from '@/modules/dashboard/components/dashboard-home-page'
import type { DashboardOverview } from '@/modules/dashboard/server/service'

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

function buildOverview(overrides: Partial<DashboardOverview> = {}): DashboardOverview {
  return {
    metrics: {
      upcomingEventCount: 2,
      totalRsvpCount: 14,
      confirmedRsvpCount: 10,
      checkedInCount: 4,
    },
    upcomingEvents: [
      {
        id: 'evt_1',
        title: 'Founders dinner',
        startsAt: new Date('2026-06-10T19:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Sao Paulo, SP',
        capacity: 20,
        confirmedCount: 10,
        remainingCapacity: 10,
      },
    ],
    recentActivity: [
      {
        id: 'log_1',
        action: 'RSVP_CONFIRMED',
        actorType: 'ORGANIZER',
        createdAt: new Date('2026-06-01T19:00:00.000Z'),
        eventId: 'evt_1',
        eventTitle: 'Founders dinner',
        guestEmail: 'ada@example.com',
        guestName: 'Ada Lovelace',
      },
    ],
    ...overrides,
  }
}

describe('DashboardHomePage', () => {
  it('renders metrics and upcoming events from backend data', () => {
    render(<DashboardHomePage overview={buildOverview()} />)

    expect(screen.getByText('Upcoming Events')).toBeTruthy()
    expect(screen.getByText('14')).toBeTruthy()
    expect(screen.getAllByText('Founders dinner')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'View event' }).getAttribute('href')).toBe(
      '/dashboard/events/evt_1',
    )
  })

  it('renders an empty state when there are no upcoming events', () => {
    render(
      <DashboardHomePage
        overview={buildOverview({
          upcomingEvents: [],
        })}
      />,
    )

    expect(screen.getByText('No upcoming events')).toBeTruthy()
  })

  it('renders an empty state when there is no recent activity', () => {
    render(
      <DashboardHomePage
        overview={buildOverview({
          recentActivity: [],
        })}
      />,
    )

    expect(screen.getByText('No activity yet')).toBeTruthy()
  })
})
