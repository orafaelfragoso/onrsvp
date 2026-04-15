import type { DashboardEventDetail } from '@/modules/dashboard/server/service'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { formatEventDateTime } from '@/shared/lib/event-time'

import {
  formatActivityAction,
  formatActivityActor,
  formatRelativeDate,
  formatRsvpStatus,
} from '../lib/presentation'
import { DashboardBreadcrumbSetter } from './dashboard-breadcrumbs'
import { EventCheckInDrawer } from './event-check-in-drawer'
import { EventEditorDrawer } from './event-editor-drawer'

function DetailMetricCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card className="border-border/60 bg-card/70">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl tracking-tight">{value}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardEventDetailPage({ detail }: { detail: DashboardEventDetail }) {
  const { event, recentActivity, recentRsvps } = detail

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <DashboardBreadcrumbSetter
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Events', href: '/dashboard/events' },
          { label: event.title },
        ]}
      />
      <Card className="border-border/60 bg-card/70">
        <CardHeader className="gap-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle>{event.title}</CardTitle>
              <CardDescription>{event.description}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <EventCheckInDrawer eventId={event.id} eventTitle={event.title} />
              <EventEditorDrawer
                mode="edit"
                eventId={event.id}
                defaults={event}
                trigger={
                  <Button variant="outline" type="button">
                    Edit Event
                  </Button>
                }
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <DetailMetricCard
          label="Schedule and location"
          value={event.location}
          note={formatEventDateTime(event.startsAt, event.timezone)}
        />
        <DetailMetricCard
          label="Confirmed vs capacity"
          value={
            event.capacity === null
              ? `${event.counts.confirmedRsvps} confirmed`
              : `${event.counts.confirmedRsvps}/${event.capacity}`
          }
          note="Confirmed guests against the event capacity."
        />
        <DetailMetricCard
          label="RSVP breakdown"
          value={`${event.counts.totalRsvps} total`}
          note={`${event.counts.confirmedRsvps} confirmed · ${event.counts.cancelledRsvps} cancelled · ${event.counts.checkedInRsvps} checked in`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Recent RSVPs</CardTitle>
            <CardDescription>The most recent RSVP submissions for this event.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentRsvps.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 bg-background/40 p-5">
                <p className="font-medium text-foreground">No RSVPs yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Guests will appear here after they submit their RSVP.
                </p>
              </div>
            ) : (
              recentRsvps.map((rsvp) => (
                <div
                  key={rsvp.id}
                  className="rounded-xl border border-border/60 bg-background/40 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-foreground">{rsvp.guestName}</p>
                      <p className="text-sm text-muted-foreground">{rsvp.guestEmail}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatRsvpStatus(rsvp.status)}
                        {rsvp.checkInCode ? ` · Code ${rsvp.checkInCode}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeDate(rsvp.createdAt)}
                    </span>
                  </div>
                  {rsvp.checkedInAt ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      Checked in {formatRelativeDate(rsvp.checkedInAt)}
                    </p>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Activity log</CardTitle>
            <CardDescription>Recent organizer-visible activity for this event.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {recentActivity.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 bg-background/40 p-5">
                <p className="font-medium text-foreground">No activity yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Operational activity will show up here as the event moves forward.
                </p>
              </div>
            ) : (
              recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-xl border border-border/60 bg-background/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-foreground">
                        {formatActivityAction(activity.action)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatActivityActor(activity.actorType)}
                        {activity.guestName ? ` · ${activity.guestName}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeDate(activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
