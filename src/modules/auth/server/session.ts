import 'server-only'

import { headers } from 'next/headers'
import { cache } from 'react'

import type { AuthSession } from '../lib/types'

import { auth } from './auth'

export const getAuthSession = cache(async (): Promise<AuthSession> => {
  return auth.api.getSession({
    headers: await headers(),
  })
})
