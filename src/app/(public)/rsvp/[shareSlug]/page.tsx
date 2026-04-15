import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getOptionalUser } from '@/modules/auth/server/guards'
import { PublicRsvpPage } from '@/modules/rsvps/components/public-rsvp-page'
import { getCachedPublicEventByShareSlug } from '@/modules/rsvps/server/public-page'

export const dynamic = 'force-dynamic'

type PublicRsvpPageProps = {
  params: Promise<{ shareSlug: string }>
}

export async function generateMetadata({ params }: PublicRsvpPageProps): Promise<Metadata> {
  const { shareSlug } = await params
  const event = await getCachedPublicEventByShareSlug(shareSlug)

  if (!event) {
    return {
      title: 'Event not found | OnRSVP',
      description: 'This RSVP link is no longer available.',
    }
  }

  return {
    title: `${event.title} | OnRSVP`,
    description: event.description,
  }
}

export default async function PublicRsvpPageRoute({ params }: PublicRsvpPageProps) {
  const { shareSlug } = await params
  const [user, event] = await Promise.all([
    getOptionalUser(),
    getCachedPublicEventByShareSlug(shareSlug),
  ])

  if (!event) {
    notFound()
  }

  return <PublicRsvpPage event={event} user={user} />
}
