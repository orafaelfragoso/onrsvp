import { mapAuthError } from '@/modules/auth/lib/error-map'

describe('mapAuthError', () => {
  it('maps duplicate email errors to a friendly message', () => {
    expect(
      mapAuthError({
        code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL',
      }),
    ).toBe('An account with this email already exists.')
  })

  it('maps invalid credentials to a safe generic message', () => {
    expect(
      mapAuthError({
        code: 'INVALID_EMAIL_OR_PASSWORD',
      }),
    ).toBe('Invalid email or password.')
  })

  it('maps unknown errors to the fallback message', () => {
    expect(
      mapAuthError({
        code: 'SOMETHING_ELSE',
        message: 'Database exploded',
        status: 500,
      }),
    ).toBe('Something went wrong. Please try again.')
  })
})
