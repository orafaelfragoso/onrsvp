import type { Session, User } from 'better-auth'

export type AuthSession = {
  session: Session
  user: User
} | null

export type AppSession = NonNullable<AuthSession>
export type AuthUser = AppSession['user']

export type AuthActionResult =
  | { ok: true }
  | {
      ok: false
      error: string
    }
