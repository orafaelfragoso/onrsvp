const DEFAULT_TEST_DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5432/onrsvp_test?schema=public'

function getDatabaseName(databaseUrl: string) {
  const url = new URL(databaseUrl)
  const databaseName = decodeURIComponent(url.pathname.slice(1))

  if (!databaseName) {
    throw new Error(`Database URL is missing a database name: ${databaseUrl}`)
  }

  return databaseName
}

export function deriveTestDatabaseUrl(databaseUrl: string) {
  const url = new URL(databaseUrl)
  const databaseName = getDatabaseName(databaseUrl)
  const baseDatabaseName = databaseName.endsWith('_shadow')
    ? databaseName.slice(0, -'_shadow'.length)
    : databaseName
  const testDatabaseName = baseDatabaseName.endsWith('_test')
    ? baseDatabaseName
    : `${baseDatabaseName}_test`

  url.pathname = `/${encodeURIComponent(testDatabaseName)}`

  return url.toString()
}

export function resolveTestDatabaseUrl(env: NodeJS.ProcessEnv = process.env) {
  if (env.TEST_DATABASE_URL) {
    return env.TEST_DATABASE_URL
  }

  if (env.DATABASE_URL) {
    return deriveTestDatabaseUrl(env.DATABASE_URL)
  }

  return DEFAULT_TEST_DATABASE_URL
}

export function assertSafeTestDatabaseUrl({
  databaseUrl,
  testDatabaseUrl,
}: {
  databaseUrl?: string
  testDatabaseUrl: string
}) {
  if (!databaseUrl) {
    return
  }

  const currentDatabaseName = getDatabaseName(databaseUrl)
  const testDatabaseName = getDatabaseName(testDatabaseUrl)

  if (currentDatabaseName === testDatabaseName) {
    throw new Error(
      `Refusing to run tests against the main database "${currentDatabaseName}". Configure TEST_DATABASE_URL or update DATABASE_URL.`,
    )
  }
}

export function getDatabaseNameFromUrl(databaseUrl: string) {
  return getDatabaseName(databaseUrl)
}

export function toAdminDatabaseUrl(databaseUrl: string) {
  const url = new URL(databaseUrl)

  url.pathname = '/postgres'

  return url.toString()
}
