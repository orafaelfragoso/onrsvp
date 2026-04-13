import { requireUser } from '@/modules/auth/server/guards'
import { DashboardShell } from '@/modules/dashboard/components/dashboard-shell'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()

  return <DashboardShell user={user}>{children}</DashboardShell>
}
