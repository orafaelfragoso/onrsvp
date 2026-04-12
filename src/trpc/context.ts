import type { AuthSession } from '@/modules/auth/lib/types'
import { getAuthSession } from '@/modules/auth/server/session'
import { prisma } from '@/shared/db/client'

export async function createInnerTRPCContext(opts?: { session?: AuthSession }) {
  const session = opts && 'session' in opts ? opts.session : await getAuthSession()

  return {
    db: prisma,
    session,
    user: session?.user ?? null,
  }
}

export async function createTRPCContext() {
  return createInnerTRPCContext()
}

export type TRPCContext = Awaited<ReturnType<typeof createInnerTRPCContext>>
