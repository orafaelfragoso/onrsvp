import { notFound } from 'next/navigation'

import { requireUser } from '@/modules/auth/server/guards'
import { DashboardEventDetailPage } from '@/modules/dashboard/components/dashboard-event-detail-page'
import { getDashboardEventDetail } from '@/modules/dashboard/server/service'
import { prisma } from '@/shared/db/client'

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  const { eventId } = await params
  const user = await requireUser()
  const detail = await getDashboardEventDetail(prisma, user.id, eventId)

  if (!detail) {
    notFound()
  }

  return <DashboardEventDetailPage detail={detail} />
}
