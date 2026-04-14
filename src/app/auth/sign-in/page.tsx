import { redirect } from 'next/navigation'

import { LoginForm } from '@/modules/auth/components/login-form'
import { sanitizeCallbackURL } from '@/modules/auth/lib/callback-url'
import { getOptionalUser } from '@/modules/auth/server/guards'

export default async function SignInPage({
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
        <LoginForm callbackURL={safeCallbackURL} />
      </div>
    </div>
  )
}
