'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { makeTRPCClient } from '@/shared/trpc/client'
import { makeQueryClient } from '@/shared/trpc/query-client'
import { TRPCProvider } from '@/trpc/react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient())
  const [trpcClient] = useState(() => makeTRPCClient())

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
        <TooltipProvider>{children}</TooltipProvider>
      </TRPCProvider>
    </QueryClientProvider>
  )
}
