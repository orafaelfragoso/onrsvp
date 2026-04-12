import './load-env'

import { defineConfig, env } from 'prisma/config'

type PrismaEnv = {
  DATABASE_URL: string
  SHADOW_DATABASE_URL?: string
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'bun run prisma/seed.ts',
  },
  datasource: {
    url: env<PrismaEnv>('DATABASE_URL'),
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
  },
})
