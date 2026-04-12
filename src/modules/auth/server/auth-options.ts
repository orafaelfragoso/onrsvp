import { nextCookies } from 'better-auth/next-js'

import { env } from '@/env'
import { prisma } from '@/shared/db/client'

import { AUTH_APP_NAME } from '../lib/constants'

export const authOptions = {
  appName: AUTH_APP_NAME,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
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
