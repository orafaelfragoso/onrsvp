import {
  AUTH_DUPLICATE_EMAIL_MESSAGE,
  AUTH_ERROR_FALLBACK_MESSAGE,
  AUTH_INVALID_CREDENTIALS_MESSAGE,
} from './constants'

type AuthErrorLike =
  | {
      code?: string
      message?: string
      status?: number
      error?: {
        code?: string
        message?: string
        status?: number
      }
    }
  | null
  | undefined

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: AUTH_INVALID_CREDENTIALS_MESSAGE,
  INVALID_EMAIL: 'Enter a valid email address.',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters.',
  USER_ALREADY_EXISTS: AUTH_DUPLICATE_EMAIL_MESSAGE,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: AUTH_DUPLICATE_EMAIL_MESSAGE,
}

function extractCode(error: AuthErrorLike) {
  return error?.code ?? error?.error?.code
}

function extractStatus(error: AuthErrorLike) {
  return error?.status ?? error?.error?.status
}

export function mapAuthError(error: AuthErrorLike) {
  const code = extractCode(error)

  if (code && code in ERROR_MESSAGES) {
    return ERROR_MESSAGES[code]
  }

  if (extractStatus(error) === 401) {
    return AUTH_INVALID_CREDENTIALS_MESSAGE
  }

  return AUTH_ERROR_FALLBACK_MESSAGE
}
