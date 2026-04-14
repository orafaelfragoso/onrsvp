// @vitest-environment jsdom

import { RsvpStatus } from '@prisma/client'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { PublicRsvpPage } from '@/modules/rsvps/components/public-rsvp-page'
import type { PublicRsvpEvent, PublicRsvpSubmission } from '@/modules/rsvps/server/service'

const { router, submitMock } = vi.hoisted(() => ({
  router: {
    refresh: vi.fn(),
  },
  submitMock: vi.fn(),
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
    rsvps: {
      submit: {
        mutate: submitMock,
      },
    },
  }),
}))

function buildEvent(overrides: Partial<PublicRsvpEvent> = {}): PublicRsvpEvent {
  return {
    id: 'evt_123',
    title: 'Launch Night',
    description: 'A focused customer launch event for product leaders and partners.',
    startsAt: new Date('2026-06-03T19:00:00.000Z'),
    timezone: 'America/Sao_Paulo',
    location: 'Sao Paulo, SP',
    capacity: 10,
    shareSlug: 'launch-night',
    confirmedRsvpCount: 4,
    remainingCapacity: 6,
    ...overrides,
  }
}

function buildSubmission(overrides: Partial<PublicRsvpSubmission> = {}): PublicRsvpSubmission {
  return {
    id: 'rsvp_123',
    eventId: 'evt_123',
    guestName: 'Ada Lovelace',
    guestEmail: 'ada@example.com',
    status: RsvpStatus.CONFIRMED,
    checkInCode: 'ABC123',
    ...overrides,
  }
}

describe('PublicRsvpPage', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders event details from the loaded event', () => {
    render(<PublicRsvpPage event={buildEvent()} />)

    expect(screen.getByText('Launch Night')).toBeTruthy()
    expect(screen.getByText('Event details')).toBeTruthy()
    expect(screen.getByText('Sao Paulo, SP')).toBeTruthy()
    expect(screen.getByText('6 seats left')).toBeTruthy()
    expect(screen.getAllByText('4 of 10 confirmed')).toHaveLength(2)
  })

  it('submits the RSVP form and shows the success state with a check-in code', async () => {
    submitMock.mockResolvedValueOnce(buildSubmission())

    render(<PublicRsvpPage event={buildEvent()} />)

    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Ada Lovelace' },
    })
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'ada@example.com' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Confirm RSVP' }))
    })

    await waitFor(() => {
      expect(submitMock).toHaveBeenCalledWith({
        shareSlug: 'launch-night',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      })
      expect(screen.getByText('RSVP confirmed')).toBeTruthy()
      expect(screen.getByText('ABC123')).toBeTruthy()
      expect(router.refresh).toHaveBeenCalledTimes(1)
    })
  })

  it('shows backend errors without leaving the form', async () => {
    submitMock.mockRejectedValueOnce(
      new Error('A confirmed RSVP already exists for this guest email.'),
    )

    render(<PublicRsvpPage event={buildEvent()} />)

    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Ada Lovelace' },
    })
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'ada@example.com' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Confirm RSVP' }))
    })

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain(
        'A confirmed RSVP already exists for this guest email.',
      )
    })
  })

  it('prevents submission when the event is already full', () => {
    render(
      <PublicRsvpPage
        event={buildEvent({
          confirmedRsvpCount: 10,
          remainingCapacity: 0,
        })}
      />,
    )

    expect(screen.getByText('Fully booked')).toBeTruthy()
    expect(
      (screen.getByRole('button', { name: 'Confirm RSVP' }) as HTMLButtonElement).disabled,
    ).toBe(true)
    expect(submitMock).not.toHaveBeenCalled()
  })
})
