'use client'

import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { authClient } from '../lib/auth-client'
import { SIGN_IN_PATH } from '../lib/constants'

export function useSignOut() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTransitionPending, startTransition] = useTransition()

  async function signOut() {
    setIsSubmitting(true)

    try {
      await authClient.signOut()

      startTransition(() => {
        router.replace(SIGN_IN_PATH as Route)
        router.refresh()
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    signOut,
    isPending: isSubmitting || isTransitionPending,
  }
}
