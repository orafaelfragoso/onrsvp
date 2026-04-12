import { buildSignInRedirectURL, sanitizeCallbackURL } from '@/modules/auth/lib/callback-url'

describe('sanitizeCallbackURL', () => {
  it('accepts internal absolute paths', () => {
    expect(sanitizeCallbackURL('/dashboard/events/new?draft=true')).toBe(
      '/dashboard/events/new?draft=true',
    )
  })

  it('rejects external urls and protocol-relative urls', () => {
    expect(sanitizeCallbackURL('https://evil.test/phish')).toBe('/dashboard')
    expect(sanitizeCallbackURL('//evil.test/phish')).toBe('/dashboard')
  })
})

describe('buildSignInRedirectURL', () => {
  it('preserves a safe callback in the sign-in redirect url', () => {
    expect(buildSignInRedirectURL('/dashboard/events/new?draft=true')).toBe(
      '/auth/sign-in?callbackURL=%2Fdashboard%2Fevents%2Fnew%3Fdraft%3Dtrue',
    )
  })
})
