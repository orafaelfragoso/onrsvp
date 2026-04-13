import Link from 'next/link'

import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'

type EventItem = {
  id: string
  title: string
  dateLabel: string
  location: string
  venue: string
  description: string
  availabilityLabel: string
}

const mockEvents: EventItem[] = [
  {
    id: 'harbor-rooftop-dinner',
    title: 'Harbor Rooftop Dinner',
    dateLabel: 'May 18, 2026 at 7:00 PM',
    location: 'Santos, SP',
    venue: 'Farol Rooftop',
    description:
      'Private sunset dinner for founders, operators, and investors with a short chef-led tasting menu.',
    availabilityLabel: '24 seats left',
  },
  {
    id: 'design-systems-breakfast',
    title: 'Design Systems Breakfast',
    dateLabel: 'May 24, 2026 at 9:30 AM',
    location: 'Sao Paulo, SP',
    venue: 'Casa Aurora',
    description:
      'Small-format breakfast focused on product systems, launch workflows, and cross-functional rituals.',
    availabilityLabel: '12 seats left',
  },
  {
    id: 'garden-summer-party',
    title: 'Garden Summer Party',
    dateLabel: 'June 1, 2026 at 5:30 PM',
    location: 'Rio de Janeiro, RJ',
    venue: 'Jardim Botanico Pavilion',
    description:
      'Open-air evening gathering with live music, signature drinks, and a flexible guest list for teams.',
    availabilityLabel: 'Open guest list',
  },
  {
    id: 'studio-product-salon',
    title: 'Studio Product Salon',
    dateLabel: 'June 8, 2026 at 6:30 PM',
    location: 'Curitiba, PR',
    venue: 'Atelie Centro',
    description:
      'Curated salon for product leaders sharing launch notes, roadmap tradeoffs, and lessons from recent releases.',
    availabilityLabel: '18 seats left',
  },
]

export function EventsLandingPage() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-6 md:px-10 md:py-10">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
              OnRSVP
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" nativeButton={false} render={<Link href="/auth/sign-in" />}>
                Sign in
              </Button>
              <Button nativeButton={false} render={<Link href="/auth/sign-up" />}>
                Sign up
              </Button>
            </div>
          </div>
        </header>

        <section className="flex flex-col gap-3">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Events worth showing up for
          </h1>
          <p className="max-w-3xl text-base text-muted-foreground text-pretty sm:text-lg">
            Discover mock upcoming events for intimate dinners, product salons, and social
            gatherings. Sign in or create an account to start managing your guest list.
          </p>
        </section>

        <section aria-label="Upcoming events">
          <div className="grid gap-4 md:grid-cols-2">
            {mockEvents.map((event) => (
              <article key={event.id}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>{event.title}</CardTitle>
                    <CardDescription>{event.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="text-sm text-muted-foreground">{event.dateLabel}</div>
                    <div className="text-sm text-muted-foreground">{event.location}</div>
                    <div className="text-sm text-muted-foreground">{event.venue}</div>
                  </CardContent>
                  <CardFooter className="border-t text-sm text-muted-foreground">
                    {event.availabilityLabel}
                  </CardFooter>
                </Card>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
