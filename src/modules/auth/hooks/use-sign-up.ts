'use client'

import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { authClient } from '../lib/auth-client'
import { sanitizeCallbackURL } from '../lib/callback-url'
import { DEFAULT_AUTH_REDIRECT } from '../lib/constants'
import { mapAuthError } from '../lib/error-map'
import type { SignUpInput } from '../lib/schemas'
import type { AuthActionResult } from '../lib/types'

export function useSignUp() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isTransitionPending, startTransition] = useTransition()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inFlightRef = useRef<Promise<AuthActionResult> | null>(null)

  async function signUp(input: SignUpInput) {
    if (inFlightRef.current) {
      return inFlightRef.current
    }

    const promise = (async () => {
      setIsSubmitting(true)
      setError(null)

      const callbackURL = sanitizeCallbackURL(input.callbackURL)
      const { error: authError } = await authClient.signUp.email({
        name: input.name,
        email: input.email,
        password: input.password,
        callbackURL,
      })

      if (authError) {
        const message = mapAuthError(authError)

        setError(message)
        return {
          ok: false as const,
          error: message,
        }
      }

      startTransition(() => {
        router.replace((callbackURL || DEFAULT_AUTH_REDIRECT) as Route)
        router.refresh()
      })

      return { ok: true as const }
    })().finally(() => {
      inFlightRef.current = null
      setIsSubmitting(false)
    })

    inFlightRef.current = promise

    return promise
  }

  return {
    signUp,
    error,
    setError,
    isPending: isSubmitting || isTransitionPending,
  }
}
