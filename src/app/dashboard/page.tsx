import { requireUser } from '@/modules/auth/server/guards'
import { DashboardHomePage } from '@/modules/dashboard/components/dashboard-home-page'
import { getDashboardOverview } from '@/modules/dashboard/server/service'
import { prisma } from '@/shared/db/client'

export default async function Page() {
  const user = await requireUser()
  const overview = await getDashboardOverview(prisma, user.id)

  return <DashboardHomePage overview={overview} />
}
