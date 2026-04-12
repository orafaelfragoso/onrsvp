import 'server-only'

import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'

import { authOptions } from './auth-options'

export const auth = betterAuth({
  ...authOptions,
  database: prismaAdapter(authOptions.database.prisma, {
    provider: authOptions.database.provider,
  }),
})
