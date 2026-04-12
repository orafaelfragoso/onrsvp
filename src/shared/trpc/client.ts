import { createTRPCClient, httpBatchLink } from '@trpc/client'
import superjson from 'superjson'

import { env } from '@/env'
import type { AppRouter } from '@/trpc/root'

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    return ''
  }

  return env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
}

export function makeTRPCClient() {
  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        transformer: superjson,
        url: `${getBaseUrl()}/api/trpc`,
      }),
    ],
  })
}
