import { notFound } from 'next/navigation'

import { requireUser } from '@/modules/auth/server/guards'
import { EventForm } from '@/modules/dashboard/components/event-form'
import { getDashboardEventEditorData } from '@/modules/dashboard/server/service'
import { prisma } from '@/shared/db/client'

export default async function EditEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params
  const user = await requireUser()
  const event = await getDashboardEventEditorData(prisma, user.id, eventId)

  if (!event) {
    notFound()
  }

  return <EventForm mode="edit" eventId={eventId} defaults={event} />
}
