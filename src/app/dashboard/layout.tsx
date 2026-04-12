import { requireUser } from '@/modules/auth/server/guards'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser()

  return children
}
