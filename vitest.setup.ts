import './load-env'
import { vi } from 'vitest'

Reflect.set(process.env, 'NODE_ENV', process.env.NODE_ENV ?? 'test')
Reflect.set(
  process.env,
  'DATABASE_URL',
  process.env.DATABASE_URL ??
    'postgresql://postgres:postgres@localhost:5432/onrsvp_test?schema=public',
)
Reflect.set(
  process.env,
  'BETTER_AUTH_SECRET',
  process.env.BETTER_AUTH_SECRET ?? 'test-secret-that-is-at-least-thirty-two-characters',
)
Reflect.set(process.env, 'BETTER_AUTH_URL', process.env.BETTER_AUTH_URL ?? 'http://localhost:3000')
Reflect.set(
  process.env,
  'NEXT_PUBLIC_APP_URL',
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
)

vi.mock('server-only', () => ({}))

if (typeof window !== 'undefined' && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  })
}
