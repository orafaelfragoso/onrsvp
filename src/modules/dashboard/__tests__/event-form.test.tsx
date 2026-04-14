// @vitest-environment jsdom

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { EventForm } from '@/modules/dashboard/components/event-form'

const { createMock, updateMock, router } = vi.hoisted(() => ({
  createMock: vi.fn(),
  updateMock: vi.fn(),
  router: {
    push: vi.fn(),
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
      create: {
        mutate: createMock,
      },
      update: {
        mutate: updateMock,
      },
    },
  }),
}))

describe('EventForm', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('shows validation errors for invalid input', async () => {
    render(<EventForm mode="create" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Create event' }))
    })

    expect(screen.getByText('Title is required.')).toBeTruthy()
    expect(screen.getByText('Description is required.')).toBeTruthy()
    expect(screen.getByText('Location is required.')).toBeTruthy()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('submits create payloads and redirects on success', async () => {
    createMock.mockResolvedValueOnce({
      id: 'evt_created',
    })

    render(<EventForm mode="create" />)

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Launch dinner' },
    })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Invite-only dinner.' },
    })
    fireEvent.change(screen.getByLabelText('Start date and time'), {
      target: { value: '2026-06-10T19:00' },
    })
    fireEvent.change(screen.getByLabelText('Time zone'), {
      target: { value: 'America/Sao_Paulo' },
    })
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Sao Paulo, SP' },
    })
    fireEvent.change(screen.getByLabelText('Capacity'), {
      target: { value: '24' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Create event' }))
    })

    await waitFor(() => {
      expect(createMock).toHaveBeenCalledWith({
        title: 'Launch dinner',
        description: 'Invite-only dinner.',
        startsAt: new Date('2026-06-10T22:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Sao Paulo, SP',
        capacity: 24,
      })
      expect(router.push).toHaveBeenCalledWith('/dashboard/events/evt_created')
      expect(router.refresh).toHaveBeenCalledTimes(1)
    })
  })

  it('submits edit payloads and preserves null capacity', async () => {
    updateMock.mockResolvedValueOnce({
      id: 'evt_123',
    })

    render(
      <EventForm
        mode="edit"
        eventId="evt_123"
        defaults={{
          title: 'Existing event',
          description: 'Current description.',
          startsAt: new Date('2026-06-10T19:00:00.000Z'),
          timezone: 'America/Sao_Paulo',
          location: 'Rio de Janeiro, RJ',
          capacity: null,
        }}
      />,
    )

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Updated event' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    })

    await waitFor(() => {
      expect(updateMock).toHaveBeenCalledWith({
        eventId: 'evt_123',
        title: 'Updated event',
        description: 'Current description.',
        startsAt: new Date('2026-06-10T19:00:00.000Z'),
        timezone: 'America/Sao_Paulo',
        location: 'Rio de Janeiro, RJ',
        capacity: null,
      })
      expect(router.push).toHaveBeenCalledWith('/dashboard/events/evt_123')
    })
  })

  it('shows backend errors inline', async () => {
    createMock.mockRejectedValueOnce(new Error('Save failed.'))

    render(<EventForm mode="create" />)

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Launch dinner' },
    })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Invite-only dinner.' },
    })
    fireEvent.change(screen.getByLabelText('Start date and time'), {
      target: { value: '2026-06-10T19:00' },
    })
    fireEvent.change(screen.getByLabelText('Time zone'), {
      target: { value: 'America/Sao_Paulo' },
    })
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Sao Paulo, SP' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Create event' }))
    })

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Save failed.')
    })
  })
})
