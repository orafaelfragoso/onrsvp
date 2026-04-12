import 'server-only'

import { redirect } from 'next/navigation'

import { SIGN_IN_PATH } from '../lib/constants'
import type { AuthUser } from '../lib/types'

import { getAuthSession } from './session'

export async function requireUser(): Promise<AuthUser> {
  const session = await getAuthSession()

  if (!session?.user) {
    redirect(SIGN_IN_PATH)
  }

  return session.user
}

export async function getOptionalUser(): Promise<AuthUser | null> {
  const session = await getAuthSession()

  return session?.user ?? null
}
