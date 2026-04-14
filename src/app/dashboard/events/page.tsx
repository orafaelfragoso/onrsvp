import { requireUser } from '@/modules/auth/server/guards'
import { DashboardEventsPage } from '@/modules/dashboard/components/dashboard-events-page'
import { getDashboardEventsList } from '@/modules/dashboard/server/service'
import { prisma } from '@/shared/db/client'

export default async function EventsPage() {
  const user = await requireUser()
  const events = await getDashboardEventsList(prisma, user.id)

  return <DashboardEventsPage events={events} now={new Date()} />
}
