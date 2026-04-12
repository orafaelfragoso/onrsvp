import { redirect } from 'next/navigation'

import type { AppSession } from '@/shared/types/auth'

import { assertSession, getAuthSession } from './session'

export async function requireSession(): Promise<AppSession> {
  const session = await getAuthSession()

  if (!session) {
    redirect('/auth/sign-in')
  }

  return assertSession(session)
}
