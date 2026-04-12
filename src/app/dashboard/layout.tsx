import { requireSession } from '@/modules/auth/server/guards'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireSession()

  return children
}
