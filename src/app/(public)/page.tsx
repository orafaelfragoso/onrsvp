import { getOptionalUser } from '@/modules/auth/server/guards'
import { EventsLandingPage } from '@/modules/events/components/events-landing-page'
import { listPublicUpcomingEvents } from '@/modules/events/server/service'
import { prisma } from '@/shared/db/client'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [user, events] = await Promise.all([getOptionalUser(), listPublicUpcomingEvents(prisma)])

  return <EventsLandingPage events={events} user={user} />
}
