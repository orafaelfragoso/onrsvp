'use client'

import type { Route } from 'next'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { authClient } from '../lib/auth-client'
import { sanitizeCallbackURL } from '../lib/callback-url'
import { DEFAULT_AUTH_REDIRECT } from '../lib/constants'
import { mapAuthError } from '../lib/error-map'
import type { SignInInput } from '../lib/schemas'
import type { AuthActionResult } from '../lib/types'

export function useSignIn() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isTransitionPending, startTransition] = useTransition()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inFlightRef = useRef<Promise<AuthActionResult> | null>(null)

  async function signIn(input: SignInInput) {
    if (inFlightRef.current) {
      return inFlightRef.current
    }

    const promise = (async () => {
      setIsSubmitting(true)
      setError(null)

      const callbackURL = sanitizeCallbackURL(input.callbackURL)
      const { error: authError } = await authClient.signIn.email({
        email: input.email,
        password: input.password,
        rememberMe: input.rememberMe,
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
    signIn,
    error,
    setError,
    isPending: isSubmitting || isTransitionPending,
  }
}
