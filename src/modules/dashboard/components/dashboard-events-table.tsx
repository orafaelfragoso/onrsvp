'use client'

import { RiDeleteBinLine, RiEditLine, RiEyeLine } from '@remixicon/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { DashboardEventsListItem } from '@/modules/dashboard/server/service'
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { formatEventDateTime } from '@/shared/lib/event-time'
import { useTRPCClient } from '@/trpc/react'

import { formatCapacityValue, getDashboardEventStatus } from '../lib/presentation'
import { useOptimisticDashboardBreadcrumbs } from './dashboard-breadcrumbs'
import { EventEditorDrawer } from './event-editor-drawer'
import { StatusPill } from './status-pill'

function DeleteEventButton({
  event,
  onDeleteStart,
  onDeleteError,
}: {
  event: DashboardEventsListItem
  onDeleteStart: (eventId: string) => void
  onDeleteError: (eventId: string, message: string) => void
}) {
  const router = useRouter()
  const trpcClient = useTRPCClient()
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  async function handleDelete() {
    onDeleteStart(event.id)
    setIsPending(true)

    try {
      await trpcClient.events.delete.mutate({
        eventId: event.id,
      })

      setOpen(false)
      router.refresh()
    } catch (error) {
      onDeleteError(
        event.id,
        error instanceof Error ? error.message : 'Could not delete this event.',
      )
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" size="sm" />} disabled={isPending}>
        <RiDeleteBinLine data-icon="inline-start" />
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete event?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes {event.title} and all related RSVPs and activity logs.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={handleDelete}>
            {isPending ? 'Deleting...' : 'Delete event'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function DashboardEventsTable({
  initialEvents,
  now,
}: {
  initialEvents: DashboardEventsListItem[]
  now: string
}) {
  const [error, setError] = useState<string | null>(null)
  const [pendingDeletionIds, setPendingDeletionIds] = useState<string[]>([])
  const currentDate = new Date(now)
  const events = initialEvents.filter((event) => !pendingDeletionIds.includes(event.id))
  const setOptimisticBreadcrumbs = useOptimisticDashboardBreadcrumbs()

  useEffect(() => {
    setPendingDeletionIds((current) =>
      current.filter((eventId) => initialEvents.some((event) => event.id === eventId)),
    )
  }, [initialEvents])

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not update events</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {events.length === 0 ? (
        <div className="px-6 pb-6">
          <div className="rounded-xl border border-dashed border-border/70 bg-background/40 p-6">
            <p className="font-medium text-foreground">No events yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your first event to manage RSVPs from the dashboard.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="border-y border-border/60 bg-background/40 text-left text-muted-foreground">
              <tr>
                <th className="px-6 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Capacity</th>
                <th className="px-4 py-3 font-medium">Confirmed</th>
                <th className="px-4 py-3 font-medium">Total RSVPs</th>
                <th className="px-4 py-3 font-medium">Checked In</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const status = getDashboardEventStatus(event, currentDate)

                return (
                  <tr key={event.id} className="border-b border-border/50">
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-foreground">{event.title}</span>
                        <span className="text-xs text-muted-foreground">{event.id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-foreground">
                      {formatEventDateTime(event.startsAt, event.timezone)}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">{event.location}</td>
                    <td className="px-4 py-4 text-foreground">
                      {formatCapacityValue(event.capacity)}
                    </td>
                    <td className="px-4 py-4 text-foreground">{event.confirmedCount}</td>
                    <td className="px-4 py-4 text-foreground">{event.rsvpCount}</td>
                    <td className="px-4 py-4 text-foreground">{event.checkedInCount}</td>
                    <td className="px-4 py-4">
                      <StatusPill status={status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          render={
                            <Link
                              href={`/dashboard/events/${event.id}`}
                              onClick={() => {
                                setOptimisticBreadcrumbs?.(`/dashboard/events/${event.id}`, [
                                  { label: 'Dashboard', href: '/dashboard' },
                                  { label: 'Events', href: '/dashboard/events' },
                                  { label: event.title },
                                ])
                              }}
                            />
                          }
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          <RiEyeLine data-icon="inline-start" />
                          View
                        </Button>
                        <EventEditorDrawer
                          mode="edit"
                          eventId={event.id}
                          defaults={event}
                          trigger={
                            <Button variant="outline" size="sm">
                              <RiEditLine data-icon="inline-start" />
                              Edit
                            </Button>
                          }
                        />
                        <DeleteEventButton
                          event={event}
                          onDeleteStart={(eventId) => {
                            setError(null)
                            setPendingDeletionIds((current) =>
                              current.includes(eventId) ? current : [...current, eventId],
                            )
                          }}
                          onDeleteError={(eventId, message) => {
                            setPendingDeletionIds((current) =>
                              current.filter((item) => item !== eventId),
                            )
                            setError(message)
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
