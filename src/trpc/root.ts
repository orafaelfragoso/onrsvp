import { env } from '@/env'
import { activityLogRouter } from '@/modules/activity-log/trpc/router'
import { authRouter } from '@/modules/auth/trpc/router'
import { eventsRouter } from '@/modules/events/trpc/router'
import { rsvpsRouter } from '@/modules/rsvps/trpc/router'

import { createTRPCRouter, publicProcedure } from './init'

const healthRouter = createTRPCRouter({
  check: publicProcedure.query(() => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    authConfigured: Boolean(env.BETTER_AUTH_SECRET),
    databaseConfigured: Boolean(env.DATABASE_URL),
  })),
})

export const appRouter = createTRPCRouter({
  health: healthRouter,
  auth: authRouter,
  events: eventsRouter,
  rsvps: rsvpsRouter,
  activityLog: activityLogRouter,
})

export type AppRouter = typeof appRouter
