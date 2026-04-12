import { nextCookies } from 'better-auth/next-js'

import { env } from '@/env'
import { prisma } from '@/shared/db/client'

import { AUTH_APP_NAME } from '../lib/constants'

const trustedOrigins = Array.from(
  new Set(
    [
      env.BETTER_AUTH_URL,
      env.NEXT_PUBLIC_APP_URL,
      env.NODE_ENV !== 'production' ? 'http://localhost:3000' : null,
      env.NODE_ENV !== 'production' ? 'http://127.0.0.1:3000' : null,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
)

export const authOptions = {
  appName: AUTH_APP_NAME,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins,
  database: {
    provider: 'postgresql' as const,
    prisma,
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  experimental: {
    joins: true,
  },
  plugins: [nextCookies()],
}
