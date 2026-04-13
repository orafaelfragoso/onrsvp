'use client'

import {
  RiAddLine,
  RiCalendarEventLine,
  RiDeleteBinLine,
  RiEditLine,
  RiEyeLine,
  RiMapPinLine,
  RiTeamLine,
  RiTimeLine,
} from '@remixicon/react'
import Link from 'next/link'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts'

import {
  activityLogs,
  events,
  monthlyAttendance,
  overviewMetrics,
  responseMix,
  responseTrend,
  rsvpActivity,
  upcomingMoments,
} from '@/modules/dashboard/lib/mock-data'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/components/ui/chart'

const attendanceChartConfig = {
  invited: {
    label: 'Invited',
    color: 'var(--color-chart-4)',
  },
  confirmed: {
    label: 'Confirmed',
    color: 'var(--color-chart-2)',
  },
} satisfies ChartConfig

const trendChartConfig = {
  confirmations: {
    label: 'Confirmations',
    color: 'var(--color-chart-2)',
  },
  declines: {
    label: 'Declines',
    color: 'var(--color-chart-5)',
  },
} satisfies ChartConfig

const mixChartConfig = {
  confirmed: {
    label: 'Confirmed',
    color: 'var(--color-chart-2)',
  },
  pending: {
    label: 'Pending',
    color: 'var(--color-chart-3)',
  },
  declined: {
    label: 'Declined',
    color: 'var(--color-chart-5)',
  },
} satisfies ChartConfig

function MetricCard({
  label,
  value,
  delta,
  note,
}: {
  label: string
  value: string
  delta: string
  note: string
}) {
  return (
    <Card className="border-border/60 bg-card/70">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl tracking-tight">{value}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="text-sm font-medium text-foreground">{delta}</p>
        <p className="text-sm leading-6 text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  )
}

function AttendanceChart() {
  return (
    <ChartContainer config={attendanceChartConfig} className="min-h-[280px] w-full">
      <AreaChart data={monthlyAttendance} margin={{ left: 4, right: 4 }}>
        <CartesianGrid vertical={false} />
        <XAxis axisLine={false} tickLine={false} dataKey="month" />
        <YAxis axisLine={false} tickLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          dataKey="invited"
          type="monotone"
          fill="var(--color-invited)"
          fillOpacity={0.12}
          stroke="var(--color-invited)"
          strokeWidth={2}
        />
        <Area
          dataKey="confirmed"
          type="monotone"
          fill="var(--color-confirmed)"
          fillOpacity={0.18}
          stroke="var(--color-confirmed)"
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  )
}

function ResponseMixChart() {
  return (
    <ChartContainer config={mixChartConfig} className="min-h-[280px] w-full">
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
        <Pie data={responseMix} dataKey="value" nameKey="name" innerRadius={68} outerRadius={98}>
          {responseMix.map((entry) => (
            <Cell key={entry.name} fill={`var(--color-${entry.name})`} />
          ))}
        </Pie>
        <Legend content={<ChartLegendContent nameKey="name" />} />
      </PieChart>
    </ChartContainer>
  )
}

function TrendChart() {
  return (
    <ChartContainer config={trendChartConfig} className="min-h-[280px] w-full">
      <LineChart data={responseTrend} margin={{ left: 4, right: 4 }}>
        <CartesianGrid vertical={false} />
        <XAxis axisLine={false} tickLine={false} dataKey="week" />
        <YAxis axisLine={false} tickLine={false} width={36} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line
          dataKey="confirmations"
          type="monotone"
          stroke="var(--color-confirmations)"
          strokeWidth={2.5}
          dot={false}
        />
        <Line
          dataKey="declines"
          type="monotone"
          stroke="var(--color-declines)"
          strokeWidth={2.5}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  )
}

function StatusPill({ label }: { label: string }) {
  const tone =
    label === 'On track'
      ? 'bg-emerald-500/15 text-emerald-300'
      : label === 'Nearly full'
        ? 'bg-amber-500/15 text-amber-300'
        : label === 'Needs push'
          ? 'bg-rose-500/15 text-rose-300'
          : 'bg-sky-500/15 text-sky-300'

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
      {label}
    </span>
  )
}

export function DashboardHomePage() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overviewMetrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Invite and confirmation velocity</CardTitle>
            <CardDescription>
              Compare campaign reach against confirmed seats over the last six months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceChart />
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Response composition</CardTitle>
            <CardDescription>Current RSVP state across all active invites.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponseMixChart />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Weekly response trend</CardTitle>
            <CardDescription>
              Confirmation versus decline movement across current campaigns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart />
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle>Upcoming moments</CardTitle>
            <CardDescription>
              Operational checkpoints likely to impact event delivery.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {upcomingMoments.map((moment) => (
              <div
                key={moment.title}
                className="rounded-xl border border-border/60 bg-background/40 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-medium text-foreground">{moment.title}</p>
                    <p className="text-sm text-muted-foreground">{moment.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    {moment.due}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function DashboardEventsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <Card className="border-border/60 bg-card/70">
        <CardHeader>
          <CardTitle>All events</CardTitle>
          <CardDescription>Mocked event table with view, edit, and delete actions.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="border-y border-border/60 bg-background/40 text-left text-muted-foreground">
                <tr>
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Guests</th>
                  <th className="px-4 py-3 font-medium">RSVP Rate</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b border-border/50">
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-foreground">{event.name}</span>
                        <span className="text-xs text-muted-foreground">{event.id}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-foreground">{event.date}</td>
                    <td className="px-4 py-4 text-muted-foreground">{event.location}</td>
                    <td className="px-4 py-4 text-foreground">
                      {event.guests}/{event.capacity}
                    </td>
                    <td className="px-4 py-4 text-foreground">{event.rsvpRate}</td>
                    <td className="px-4 py-4">
                      <StatusPill label={event.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          render={<Link href={`/dashboard/events/${event.id}`} />}
                          nativeButton={false}
                          variant="outline"
                          size="sm"
                        >
                          <RiEyeLine data-icon="inline-start" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <RiEditLine data-icon="inline-start" />
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          <RiDeleteBinLine data-icon="inline-start" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function DashboardNewEventPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <Card className="border-border/60 bg-card/70">
        <CardHeader>
          <CardTitle>Create event</CardTitle>
          <CardDescription>
            Mocked destination for the Create Event CTA. Real event creation flow can replace this
            later.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          {['Basics', 'Guests', 'RSVP Settings', 'Publishing'].map((section) => (
            <div
              key={section}
              className="rounded-xl border border-dashed border-border/70 bg-background/40 p-5"
            >
              <p className="font-medium text-foreground">{section}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Placeholder area for future event creation UI.
              </p>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button>
            <RiAddLine data-icon="inline-start" />
            Mock Save Draft
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

export function DashboardEventDetailPage({ eventId }: { eventId: string }) {
  const event = events.find((item) => item.id === eventId) ?? events[0]

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Location"
          value={event.location}
          delta={event.date}
          note="Venue and timing summary for the selected event."
        />
        <MetricCard
          label="Guests"
          value={`${event.guests}`}
          delta={`${event.guests}/${event.capacity} seats`}
          note="Current guest count against available venue capacity."
        />
        <MetricCard
          label="Status"
          value={event.rsvpRate}
          delta={event.status}
          note="Mocked event health snapshot until live data is connected."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle className="inline-flex items-center gap-2">
              <RiTeamLine />
              Recent RSVPs
            </CardTitle>
            <CardDescription>
              RSVP details are now represented inside the event detail page.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {rsvpActivity.map((row) => (
              <div
                key={`${row.guest}-${row.time}`}
                className="rounded-xl border border-border/60 bg-background/40 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-foreground">{row.guest}</p>
                    <p className="text-sm text-muted-foreground">{row.response}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{row.time}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <RiCalendarEventLine />
                    {row.event}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <RiMapPinLine />
                    {row.channel}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/70">
          <CardHeader>
            <CardTitle className="inline-flex items-center gap-2">
              <RiTimeLine />
              Activity log
            </CardTitle>
            <CardDescription>
              Operational history is folded into the event detail page.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {activityLogs.map((row) => (
              <div
                key={`${row.actor}-${row.time}`}
                className="rounded-xl border border-border/60 bg-background/40 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">{row.action}</p>
                    <p className="text-sm text-muted-foreground">{row.target}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{row.time}</span>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  {row.actor} · {row.tone}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
