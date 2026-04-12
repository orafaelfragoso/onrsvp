import type { auth } from '@/modules/auth/server/auth'

export type AuthSession = Awaited<ReturnType<typeof auth.api.getSession>>
export type AppSession = NonNullable<AuthSession>
