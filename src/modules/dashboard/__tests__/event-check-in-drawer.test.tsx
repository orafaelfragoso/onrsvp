// @vitest-environment jsdom

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { EventCheckInDrawer } from '@/modules/dashboard/components/event-check-in-drawer'

const { checkInByCodeMock, router } = vi.hoisted(() => ({
  checkInByCodeMock: vi.fn(),
  router: {
    refresh: vi.fn(),
  },
}))

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}))

vi.mock('@/trpc/react', () => ({
  useTRPCClient: () => ({
    rsvps: {
      checkInByCode: {
        mutate: checkInByCodeMock,
      },
    },
  }),
}))

describe('EventCheckInDrawer', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('opens the drawer and checks in a guest with a normalized code', async () => {
    checkInByCodeMock.mockResolvedValueOnce({
      id: 'rsvp_1',
      guestName: 'Ada Lovelace',
      checkInCode: 'ABC123',
    })

    render(<EventCheckInDrawer eventId="evt_1" eventTitle="Launch dinner" />)

    fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))

    expect(
      screen.getByText(/Enter the RSVP code from Launch dinner's public confirmation page/),
    ).toBeTruthy()

    fireEvent.change(screen.getByLabelText('RSVP code'), {
      target: { value: ' abc123 ' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))
    })

    await waitFor(() => {
      expect(checkInByCodeMock).toHaveBeenCalledWith({
        eventId: 'evt_1',
        checkInCode: 'ABC123',
      })
      expect(router.refresh).toHaveBeenCalledTimes(1)
      expect(screen.getByText('Guest checked in')).toBeTruthy()
      expect(screen.getByText(/Ada Lovelace has been checked in/)).toBeTruthy()
    })
  })

  it('shows backend errors inline', async () => {
    checkInByCodeMock.mockRejectedValueOnce(new Error('RSVP not found.'))

    render(<EventCheckInDrawer eventId="evt_1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))
    fireEvent.change(screen.getByLabelText('RSVP code'), {
      target: { value: 'MISSING' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))
    })

    await waitFor(() => {
      expect(screen.getByText('RSVP not found.')).toBeTruthy()
    })
  })

  it('prevents duplicate submissions while the mutation is pending', async () => {
    let resolveMutation: ((value: { guestName: string }) => void) | null = null
    checkInByCodeMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveMutation = resolve
        }),
    )

    render(<EventCheckInDrawer eventId="evt_1" />)

    fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))
    fireEvent.change(screen.getByLabelText('RSVP code'), {
      target: { value: 'ABC123' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Check in guest' }))
    })

    await waitFor(() => {
      expect(
        (screen.getByRole('button', { name: 'Checking in...' }) as HTMLButtonElement).disabled,
      ).toBe(true)
      expect(checkInByCodeMock).toHaveBeenCalledTimes(1)
    })

    fireEvent.click(screen.getByRole('button', { name: 'Checking in...' }))

    expect(checkInByCodeMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveMutation?.({
        guestName: 'Ada Lovelace',
      })
    })
  })
})
