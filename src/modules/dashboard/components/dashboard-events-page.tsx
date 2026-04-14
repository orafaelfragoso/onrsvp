import type { DashboardEventsListItem } from '@/modules/dashboard/server/service'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'

import { DashboardEventsTable } from './dashboard-events-table'

export function DashboardEventsPage({
  events,
  now,
}: {
  events: DashboardEventsListItem[]
  now: Date
}) {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <Card className="border-border/60 bg-card/70">
        <CardHeader>
          <CardTitle>All events</CardTitle>
          <CardDescription>
            Manage capacity, RSVP progress, and event lifecycle in one place.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <DashboardEventsTable initialEvents={events} now={now.toISOString()} />
        </CardContent>
      </Card>
    </div>
  )
}
