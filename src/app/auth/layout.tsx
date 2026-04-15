import { redirect } from 'next/navigation'

import { DEFAULT_AUTH_REDIRECT } from '@/modules/auth/lib/constants'
import { getOptionalUser } from '@/modules/auth/server/guards'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getOptionalUser()

  if (user) {
    redirect(DEFAULT_AUTH_REDIRECT)
  }

  return <>{children}</>
}
