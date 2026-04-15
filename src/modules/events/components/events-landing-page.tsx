import Link from 'next/link'

import type { AuthUser } from '@/modules/auth/lib/types'
import type { PublicEventListItem } from '@/modules/events/server/service'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { formatRemainingCapacity } from '@/shared/lib/event-presentation'
import { formatEventDateTime } from '@/shared/lib/event-time'
import { PublicNavigation } from './public-navigation'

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
                <CardDescription>
                  New invites, launches, and RSVP openings will show up here as soon as organizers
                  publish them.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((event) => (
                <article key={event.id}>
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle>{event.title}</CardTitle>
                      <CardDescription>{event.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                      <div className="text-sm text-muted-foreground">
                        {formatEventDateTime(event.startsAt, event.timezone)}
                      </div>
                      <div className="text-sm text-muted-foreground">{event.location}</div>
                    </CardContent>
                    <CardFooter className="mt-auto flex items-center justify-between gap-4 border-t">
                      <span className="text-sm text-muted-foreground">
                        {formatRemainingCapacity(event.remainingCapacity)}
                      </span>
                      <Button
                        nativeButton={false}
                        render={<Link href={`/rsvp/${event.shareSlug}`} />}
                        size="sm"
                      >
                        Reserve spot
                      </Button>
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
