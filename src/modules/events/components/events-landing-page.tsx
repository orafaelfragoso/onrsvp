import { RiCalendarEventLine, RiMapPinLine } from '@remixicon/react'
import Link from 'next/link'

import type { AuthUser } from '@/modules/auth/lib/types'
import type { PublicEventListItem } from '@/modules/events/server/service'
import { buttonVariants } from '@/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Progress } from '@/shared/components/ui/progress'
import { formatRemainingCapacity } from '@/shared/lib/event-presentation'
import { formatEventDateTime } from '@/shared/lib/event-time'
import { cn } from '@/shared/lib/utils'
import { PublicNavigation } from './public-navigation'

function getCapacityProgress({
  capacity,
  confirmedRsvpCount,
  remainingCapacity,
}: Pick<PublicEventListItem, 'capacity' | 'confirmedRsvpCount' | 'remainingCapacity'>) {
  if (capacity === null || remainingCapacity === null || capacity <= 0) {
    return 100
  }

  return Math.round((confirmedRsvpCount / capacity) * 100)
}

export function EventsLandingPage({
  events,
  user,
}: {
  events: PublicEventListItem[]
  user?: AuthUser | null
}) {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PublicNavigation user={user ?? null} />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 md:px-10 md:py-12">
        <section className="flex flex-col gap-3">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Discover events people actually want to attend
          </h1>
          <p className="max-w-3xl text-base text-muted-foreground text-pretty sm:text-lg">
            Browse upcoming launches, dinners, and guest-list experiences. Reserve your spot in
            seconds with the same RSVP flow hosts use to manage every guest behind the scenes.
          </p>
        </section>

        <section aria-label="Upcoming events">
          {events.length === 0 ? (
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle>Nothing is live yet</CardTitle>
                <p className="text-sm text-muted-foreground">
                  New invites, launches, and RSVP openings will show up here as soon as organizers
                  publish them.
                </p>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {events.map((event) => (
                <article key={event.id} className="min-w-0">
                  <Card size="sm" className="h-[360px] border border-border/70">
                    <CardHeader className="gap-2">
                      <CardTitle className="line-clamp-2 text-3xl leading-tight font-semibold">
                        {event.title}
                      </CardTitle>
                      <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
                        {event.description}
                      </p>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-end gap-4">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                          <RiCalendarEventLine
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                          />
                          <span className="leading-5">
                            {formatEventDateTime(event.startsAt, event.timezone)}
                          </span>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                          <RiMapPinLine aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                          <span className="leading-5">{event.location}</span>
                        </div>
                      </div>

                      <Progress
                        aria-label={`Seats left for ${event.title}`}
                        className="gap-2"
                        value={getCapacityProgress(event)}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                            Capacity
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatRemainingCapacity(event.remainingCapacity)}
                          </span>
                        </div>
                      </Progress>
                    </CardContent>
                    <CardFooter className="mt-auto">
                      <Link
                        href={`/rsvp/${event.shareSlug}`}
                        className={cn(
                          buttonVariants({ variant: 'link', size: 'sm' }),
                          'h-auto px-0 py-0 text-sm',
                        )}
                      >
                        Reserve spot
                      </Link>
                    </CardFooter>
                  </Card>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
