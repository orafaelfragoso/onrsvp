import { buildSignInRedirectURL, sanitizeCallbackURL } from '@/modules/auth/lib/callback-url'

describe('sanitizeCallbackURL', () => {
  it('accepts internal absolute paths', () => {
    expect(sanitizeCallbackURL('/dashboard/events?draft=true')).toBe('/dashboard/events?draft=true')
  })

  it('rejects external urls and protocol-relative urls', () => {
    expect(sanitizeCallbackURL('https://evil.test/phish')).toBe('/dashboard')
    expect(sanitizeCallbackURL('//evil.test/phish')).toBe('/dashboard')
  })
})

describe('buildSignInRedirectURL', () => {
  it('preserves a safe callback in the sign-in redirect url', () => {
    expect(buildSignInRedirectURL('/dashboard/events?draft=true')).toBe(
      '/auth/sign-in?callbackURL=%2Fdashboard%2Fevents%3Fdraft%3Dtrue',
    )
  })
})
