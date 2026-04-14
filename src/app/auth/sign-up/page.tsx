import { redirect } from 'next/navigation'

import { SignupForm } from '@/modules/auth/components/signup-form'
import { sanitizeCallbackURL } from '@/modules/auth/lib/callback-url'
import { getOptionalUser } from '@/modules/auth/server/guards'

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackURL?: string | string[]
  }>
}) {
  const user = await getOptionalUser()

  if (user) {
    redirect('/dashboard')
  }

  const { callbackURL } = await searchParams
  const safeCallbackURL = sanitizeCallbackURL(callbackURL)

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <SignupForm callbackURL={safeCallbackURL} />
      </div>
    </div>
  )
}
