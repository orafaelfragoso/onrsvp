import type { AuthUser } from '@/modules/auth/lib/types'
import { PublicNavigation } from '@/modules/events/components/public-navigation'
import type { PublicRsvpEvent } from '@/modules/rsvps/server/service'
import { Separator } from '@/shared/components/ui/separator'
import { formatCapacitySummary, formatRemainingCapacity } from '@/shared/lib/event-presentation'
import { formatEventDateTime } from '@/shared/lib/event-time'

import { PublicRsvpForm } from './public-rsvp-form'

export function PublicRsvpPage({
  event,
  user,
}: {
  event: PublicRsvpEvent
  user?: AuthUser | null
}) {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <PublicNavigation user={user ?? null} />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:px-10 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,420px)] lg:items-start lg:gap-14 xl:gap-18">
          <section className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <h1 className="font-heading text-5xl font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
                {event.title}
              </h1>
              <p className="max-w-3xl text-base text-muted-foreground text-pretty sm:text-lg">
                {event.description}
              </p>
            </div>

            <Separator />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Starts
                </div>
                <div className="text-sm text-foreground">
                  {formatEventDateTime(event.startsAt, event.timezone)}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Location
                </div>
                <div className="text-sm text-foreground">{event.location}</div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  Availability
                </div>
                <div className="text-sm text-foreground">
                  {formatRemainingCapacity(event.remainingCapacity)}
                </div>
              </div>
              <div className="flex flex-col gap-1">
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
            </div>
          </section>

          <aside>
            <PublicRsvpForm event={event} />
          </aside>
        </div>
      </div>
    </main>
  )
}
