import Link from 'next/link'

import type { PublicRsvpEvent } from '@/modules/rsvps/server/service'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { formatCapacitySummary, formatRemainingCapacity } from '@/shared/lib/event-presentation'
import { formatEventDateTime } from '@/shared/lib/event-time'

import { PublicRsvpForm } from './public-rsvp-form'

export function PublicRsvpPage({ event }: { event: PublicRsvpEvent }) {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-6 md:px-10 md:py-10">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
            OnRSVP
          </Link>
          <Button nativeButton={false} render={<Link href="/" />} size="sm" variant="ghost">
            See all events
          </Button>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,420px)] lg:items-start">
          <section className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.18em] text-muted-foreground">
                Public RSVP
              </p>
              <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                {event.title}
              </h1>
              <p className="max-w-3xl text-base text-muted-foreground text-pretty sm:text-lg">
                {event.description}
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Event details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Starts
                  </div>
                  <div className="text-sm text-foreground">
                    {formatEventDateTime(event.startsAt, event.timezone)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Location
                  </div>
                  <div className="text-sm text-foreground">{event.location}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Availability
                  </div>
                  <div className="text-sm text-foreground">
                    {formatRemainingCapacity(event.remainingCapacity)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Guest list
                  </div>
                  <div className="text-sm text-foreground">
                    {formatCapacitySummary(
                      event.confirmedRsvpCount,
                      event.capacity,
                      event.remainingCapacity,
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <aside>
            <PublicRsvpForm event={event} />
          </aside>
        </div>
      </div>
    </main>
  )
}
