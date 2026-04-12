import type { Session } from 'better-auth'

import { getAuthSession } from '@/modules/auth/server/session'
import { prisma } from '@/shared/db/client'

export async function createInnerTRPCContext(opts?: {
  headers?: Headers
  session?: Session | null
}) {
  const requestHeaders = opts?.headers ?? new Headers()
  const session = opts && 'session' in opts ? opts.session : await getAuthSession()

  return {
    db: prisma,
    headers: requestHeaders,
    session,
  }
}

export async function createTRPCContext(opts: { headers: Headers }) {
  return createInnerTRPCContext({
    headers: opts.headers,
  })
}

export type TRPCContext = Awaited<ReturnType<typeof createInnerTRPCContext>>
