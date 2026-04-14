import { requireUser } from '@/modules/auth/server/guards'
import { EventForm } from '@/modules/dashboard/components/event-form'

export default async function NewEventPage() {
  await requireUser()

  return <EventForm mode="create" />
}
