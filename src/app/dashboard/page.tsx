import { DashboardSessionCard } from '@/modules/auth/components/dashboard-session-card'
import { requireUser } from '@/modules/auth/server/guards'

export default async function DashboardPage() {
  const user = await requireUser()

  return <DashboardSessionCard user={user} />
}
