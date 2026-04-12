'use client'

import { SubmitButton } from '@/shared/components/forms/submit-button'

import { useSignOut } from '../hooks/use-sign-out'

export function SignOutButton() {
  const { isPending, signOut } = useSignOut()

  return (
    <SubmitButton
      type="button"
      variant="outline"
      pendingText="Signing out..."
      isPending={isPending}
      onClick={() => {
        void signOut()
      }}
    >
      Sign out
    </SubmitButton>
  )
}
