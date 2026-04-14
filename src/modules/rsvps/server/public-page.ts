import 'server-only'

import { TRPCError } from '@trpc/server'
import { cache } from 'react'

import { prisma } from '@/shared/db/client'

import { getPublicEventByShareSlug } from './service'

export const getCachedPublicEventByShareSlug = cache(async (shareSlug: string) => {
  try {
    return await getPublicEventByShareSlug(prisma, {
      shareSlug,
    })
  } catch (error) {
    if (error instanceof TRPCError && error.code === 'NOT_FOUND') {
      return null
    }

    throw error
  }
})
