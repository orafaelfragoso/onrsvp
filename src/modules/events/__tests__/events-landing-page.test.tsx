// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react'

import { EventsLandingPage } from '@/modules/events/components/events-landing-page'
import type { PublicEventListItem } from '@/modules/events/server/service'
import { formatEventDateTime } from '@/shared/lib/event-time'

const setTheme = vi.fn()
const useThemeMock = vi.fn()

const events: PublicEventListItem[] = [
  {
    id: 'evt-harbor-rooftop-dinner',
    title: 'Harbor Rooftop Dinner',
    description:
      'Private sunset dinner for founders, operators, and investors with a short chef-led tasting menu.',
    startsAt: new Date('2026-05-18T22:00:00.000Z'),
    timezone: 'America/Sao_Paulo',
    location: 'Santos, SP',
    capacity: 32,
    shareSlug: 'harbor-rooftop-dinner-abc123',
    confirmedRsvpCount: 8,
    remainingCapacity: 24,
  },
  {
    id: 'evt-garden-party',
    title: 'Garden Summer Party',
    description:
      'Open-air evening gathering with live music, signature drinks, and a flexible guest list for teams.',
    startsAt: new Date('2026-06-01T20:30:00.000Z'),
    timezone: 'America/Sao_Paulo',
    location: 'Rio de Janeiro, RJ',
    capacity: null,
    shareSlug: 'garden-summer-party-def456',
    confirmedRsvpCount: 14,
    remainingCapacity: null,
  },
]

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

vi.mock('next-themes', () => ({
  useTheme: () => useThemeMock(),
}))

describe('EventsLandingPage', () => {
  beforeEach(() => {
    setTheme.mockReset()
    useThemeMock.mockReturnValue({
      resolvedTheme: 'dark',
      setTheme,
    })
  })

  it('renders one text logo and auth CTAs', () => {
    render(<EventsLandingPage events={events} />)

    const navigation = screen.getByRole('navigation', { name: 'Primary' })
    const signInCTA = screen.getByRole('button', { name: 'Sign in' })
    const signUpCTA = screen.getByRole('button', { name: 'Sign up' })
    const themeButton = screen.getByRole('button', { name: 'Switch to light mode' })

    expect(within(navigation).getByText('OnRSVP')).toBeTruthy()
    expect(signInCTA.getAttribute('href')).toBe('/auth/sign-in')
    expect(signUpCTA.getAttribute('href')).toBe('/auth/sign-up')
    expect(themeButton).toBeTruthy()
  })

  it('renders server-provided events with key content', () => {
    render(<EventsLandingPage events={events} />)

    expect(screen.getByText('Harbor Rooftop Dinner')).toBeTruthy()
    expect(screen.getByText('Garden Summer Party')).toBeTruthy()

    expect(
      screen.getByText(formatEventDateTime(events[0].startsAt, events[0].timezone)),
    ).toBeTruthy()
    expect(screen.getByText('Santos, SP')).toBeTruthy()
    expect(screen.getByText('24 seats left')).toBeTruthy()
    expect(screen.getByText('Open guest list')).toBeTruthy()
  })

  it('renders RSVP links for each event card', () => {
    render(<EventsLandingPage events={events} />)

    const eventsSection = screen.getByRole('region', { name: 'Upcoming events' })
    const eventLinks = within(eventsSection).getAllByRole('button', {
      name: 'Reserve spot',
    })

    expect(eventLinks).toHaveLength(2)
    expect(eventLinks[0]?.getAttribute('href')).toBe('/rsvp/harbor-rooftop-dinner-abc123')
    expect(eventLinks[1]?.getAttribute('href')).toBe('/rsvp/garden-summer-party-def456')
  })

  it('renders an empty state when no future events are available', () => {
    render(<EventsLandingPage events={[]} />)

    expect(screen.getByText('Nothing is live yet')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Reserve spot' })).toBeNull()
  })

  it('toggles the landing page theme button to light mode', () => {
    render(<EventsLandingPage events={events} />)

    const themeButton = screen.getByRole('button', { name: 'Switch to light mode' })

    themeButton.click()

    expect(setTheme).toHaveBeenCalledWith('light')
  })
})
