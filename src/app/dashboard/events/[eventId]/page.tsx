import { DashboardEventDetailPage } from '@/modules/dashboard/components/dashboard-pages'

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>
}) {
  const { eventId } = await params

  return <DashboardEventDetailPage eventId={eventId} />
}
