import type { BetterAuthOptions } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'

import { env } from '@/env'
import { prisma } from '@/shared/db/client'

import { AUTH_APP_NAME } from '../lib/constants'

const allowedHosts = Array.from(
  new Set(
    [
      'localhost:*',
      '127.0.0.1:*',
      '*.vercel.app',
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
      process.env.VERCEL_URL,
    ].filter((host): host is string => Boolean(host)),
  ),
)

const fallbackBaseUrl = (() => {
  const fallbackHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL

  if (!fallbackHost || env.NODE_ENV === 'development') {
    return undefined
  }

  return `https://${fallbackHost}`
})()

const baseUrlProtocol = env.NODE_ENV === 'development' ? 'http' : 'auto'

export const authOptions = {
  appName: AUTH_APP_NAME,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: {
    allowedHosts,
    fallback: fallbackBaseUrl,
    protocol: baseUrlProtocol,
  },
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
} satisfies BetterAuthOptions
