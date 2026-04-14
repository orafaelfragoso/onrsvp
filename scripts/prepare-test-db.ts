import { execFileSync } from 'node:child_process'
import path from 'node:path'

import { Client } from 'pg'

import '../load-env'
import {
  assertSafeTestDatabaseUrl,
  getDatabaseNameFromUrl,
  resolveTestDatabaseUrl,
  toAdminDatabaseUrl,
} from '../src/shared/db/url'

async function ensureDatabaseExists(databaseUrl: string) {
  const databaseName = getDatabaseNameFromUrl(databaseUrl)
  const adminClient = new Client({
    connectionString: toAdminDatabaseUrl(databaseUrl),
  })

  await adminClient.connect()

  try {
    const result = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      databaseName,
    ])

    if (result.rowCount === 0) {
      const escapedDatabaseName = databaseName.replaceAll('"', '""')

      await adminClient.query(`CREATE DATABASE "${escapedDatabaseName}"`)
    }
  } finally {
    await adminClient.end()
  }
}

async function main() {
  const testDatabaseUrl = resolveTestDatabaseUrl(process.env)

  assertSafeTestDatabaseUrl({
    databaseUrl: process.env.DATABASE_URL,
    testDatabaseUrl,
  })

  await ensureDatabaseExists(testDatabaseUrl)

  const prismaCliPath = path.resolve(process.cwd(), 'node_modules/.bin/prisma')

  execFileSync(prismaCliPath, ['db', 'push', '--url', testDatabaseUrl], {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
    },
  })
}

await main()
