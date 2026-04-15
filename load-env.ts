import fs from 'node:fs'
import path from 'node:path'

const ENV_FILES = ['.env', '.env.local', '.env.worktree.local'] as const
const LOAD_ENV_MARKER = Symbol.for('onrsvp.load-env.initialized')

type GlobalWithMarker = typeof globalThis & {
  [LOAD_ENV_MARKER]?: boolean
}

function parseEnvValue(rawValue: string) {
  const value = rawValue.trim()

  if (!value) {
    return ''
  }

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1)
  }

  const commentIndex = value.indexOf(' #')

  if (commentIndex >= 0) {
    return value.slice(0, commentIndex).trim()
  }

  return value
}

function parseEnvFile(fileContents: string) {
  const parsed: Record<string, string> = {}

  for (const line of fileContents.split(/\r?\n/u)) {
    const trimmedLine = line.trim()

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue
    }

    const match = trimmedLine.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/u)

    if (!match) {
      continue
    }

    const [, key, rawValue] = match
    parsed[key] = parseEnvValue(rawValue)
  }

  return parsed
}

function loadEnv() {
  const globalWithMarker = globalThis as GlobalWithMarker

  if (globalWithMarker[LOAD_ENV_MARKER]) {
    return
  }

  // Vercel injects environment variables for build/runtime. Prefer platform envs there.
  if (process.env.VERCEL === '1') {
    globalWithMarker[LOAD_ENV_MARKER] = true
    return
  }

  const cwd = process.cwd()
  const initialKeys = new Set(Object.keys(process.env))

  for (const fileName of ENV_FILES) {
    const filePath = path.join(cwd, fileName)

    if (!fs.existsSync(filePath)) {
      continue
    }

    const parsed = parseEnvFile(fs.readFileSync(filePath, 'utf8'))

    for (const [key, value] of Object.entries(parsed)) {
      if (initialKeys.has(key)) {
        continue
      }

      process.env[key] = value
    }
  }

  globalWithMarker[LOAD_ENV_MARKER] = true
}

loadEnv()
