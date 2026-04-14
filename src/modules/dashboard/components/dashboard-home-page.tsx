import Link from 'next/link'

import type { DashboardOverview } from '@/modules/dashboard/server/service'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { formatCapacitySummary } from '@/shared/lib/event-presentation'
import { formatEventDateTime } from '@/shared/lib/event-time'

import { formatActivityAction, formatActivityActor, formatRelativeDate } from '../lib/presentation'

function MetricCard({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <Card className="border-border/60 bg-card/70">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl tracking-tight">{value.toLocaleString()}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardHomePage({ overview }: { overview: DashboardOverview }) {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Upcoming Events"
          value={overview.metrics.upcomingEventCount}
          note="Owned events that have not started yet."
        />
        <MetricCard
          label="Total RSVPs"
          value={overview.metrics.totalRsvpCount}
          note="Every RSVP currently attached to your events."
        />
        <MetricCard
          label="Confirmed RSVPs"
          value={overview.metrics.confirmedRsvpCount}
          note="Guests who currently hold confirmed seats."
        />
        <MetricCard
          label="Checked-In Guests"
          value={overview.metrics.checkedInCount}
          note="Guests who have already been checked in."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Upcoming events</CardTitle>
            <CardDescription>The next five events on your schedule.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {overview.upcomingEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 bg-background/40 p-5">
                <p className="font-medium text-foreground">No upcoming events</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Create an event to start collecting RSVPs from the dashboard.
                </p>
              </div>
            ) : (
              overview.upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="rounded-xl border border-border/60 bg-background/40 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-foreground">{event.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatEventDateTime(event.startsAt, event.timezone)}
                      </p>
                      <p className="text-sm text-muted-foreground">{event.location}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCapacitySummary(
                          event.confirmedCount,
                          event.capacity,
                          event.remainingCapacity,
                        )}
                      </p>
                    </div>
                    <Button
                      render={<Link href={`/dashboard/events/${event.id}`} />}
                      nativeButton={false}
                      size="sm"
                      variant="outline"
                    >
                      View event
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>
              The latest organizer-visible activity across your events.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {overview.recentActivity.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 bg-background/40 p-5">
                <p className="font-medium text-foreground">No activity yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Activity will appear here as guests RSVP and organizers manage events.
                </p>
              </div>
            ) : (
              overview.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-xl border border-border/60 bg-background/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-foreground">
                        {formatActivityAction(activity.action)}
                      </p>
                      <p className="text-sm text-muted-foreground">{activity.eventTitle}</p>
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
