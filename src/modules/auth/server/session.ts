import { headers } from 'next/headers'

import type { AppSession, AuthSession } from '@/shared/types/auth'

import { auth } from './auth'

export async function getAuthSession(): Promise<AuthSession> {
  return auth.api.getSession({
    headers: await headers(),
  })
}

export function assertSession(session: AuthSession): AppSession {
  if (!session) {
    throw new Error('Session required')
  }

  return session
}
