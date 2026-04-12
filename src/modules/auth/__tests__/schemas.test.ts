import { signInSchema, signUpSchema } from '@/modules/auth/lib/schemas'

describe('signInSchema', () => {
  it('accepts a valid sign-in payload', () => {
    const result = signInSchema.parse({
      email: 'Host@OnRSVP.com ',
      password: 'password123',
      rememberMe: true,
      callbackURL: '/dashboard/events/new',
    })

    expect(result).toEqual({
      email: 'host@onrsvp.com',
      password: 'password123',
      rememberMe: true,
      callbackURL: '/dashboard/events/new',
    })
  })

  it('rejects an invalid email address', () => {
    const result = signInSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
      rememberMe: true,
    })

    expect(result.success).toBe(false)
  })

  it('rejects a password that is too short', () => {
    const result = signInSchema.safeParse({
      email: 'host@onrsvp.com',
      password: 'short',
      rememberMe: true,
    })

    expect(result.success).toBe(false)
  })
})

describe('signUpSchema', () => {
  it('accepts a valid sign-up payload', () => {
    const result = signUpSchema.parse({
      name: 'Alex Morgan',
      email: 'Alex@OnRSVP.com ',
      password: 'password123',
      confirmPassword: 'password123',
      callbackURL: '/dashboard',
    })

    expect(result).toEqual({
      name: 'Alex Morgan',
      email: 'alex@onrsvp.com',
      password: 'password123',
      confirmPassword: 'password123',
      callbackURL: '/dashboard',
    })
  })

  it('rejects mismatched confirmation passwords', () => {
    const result = signUpSchema.safeParse({
      name: 'Alex Morgan',
      email: 'alex@onrsvp.com',
      password: 'password123',
      confirmPassword: 'password124',
    })

    expect(result.success).toBe(false)
  })

  it('rejects a blank name', () => {
    const result = signUpSchema.safeParse({
      name: ' ',
      email: 'alex@onrsvp.com',
      password: 'password123',
      confirmPassword: 'password123',
    })

    expect(result.success).toBe(false)
  })
})
