// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react'

import { EventsLandingPage } from '@/modules/events/components/events-landing-page'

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

describe('EventsLandingPage', () => {
  it('renders one text logo and auth CTAs', () => {
    render(<EventsLandingPage />)

    const signInCTA = screen.getByRole('button', { name: 'Sign in' })
    const signUpCTA = screen.getByRole('button', { name: 'Sign up' })

    expect(screen.getAllByText('OnRSVP')).toHaveLength(1)
    expect(signInCTA.getAttribute('href')).toBe('/auth/sign-in')
    expect(signUpCTA.getAttribute('href')).toBe('/auth/sign-up')
  })

  it('renders all mock events with key content', () => {
    render(<EventsLandingPage />)

    expect(screen.getByText('Harbor Rooftop Dinner')).toBeTruthy()
    expect(screen.getByText('Design Systems Breakfast')).toBeTruthy()
    expect(screen.getByText('Garden Summer Party')).toBeTruthy()
    expect(screen.getByText('Studio Product Salon')).toBeTruthy()

    expect(screen.getByText('May 18, 2026 at 7:00 PM')).toBeTruthy()
    expect(screen.getByText('Farol Rooftop')).toBeTruthy()
    expect(screen.getByText('24 seats left')).toBeTruthy()
  })

  it('does not expose event CTA buttons', () => {
    render(<EventsLandingPage />)

    const eventsSection = screen.getByRole('region', { name: 'Upcoming events' })
    const eventButtons = within(eventsSection).queryAllByRole('link', {
      name: /sign in|sign up/i,
    })

    expect(eventButtons).toHaveLength(0)
    expect(within(eventsSection).queryByRole('button')).toBeNull()
  })
})
