import { getSessionCookie } from 'better-auth/cookies'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import { buildSignInRedirectURL } from '@/modules/auth/lib/callback-url'

export function proxy(request: NextRequest) {
  const sessionToken = getSessionCookie(request.headers)

  if (sessionToken) {
    return NextResponse.next()
  }

  const callbackURL = `${request.nextUrl.pathname}${request.nextUrl.search}`
  const redirectURL = new URL(buildSignInRedirectURL(callbackURL), request.url)

  return NextResponse.redirect(redirectURL)
}

export const config = {
  matcher: ['/dashboard/:path*'],
}
