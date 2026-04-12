import { AUTH_CALLBACK_SEARCH_PARAM, DEFAULT_AUTH_REDIRECT, SIGN_IN_PATH } from './constants'

function getStringValue(value: string | string[] | null | undefined) {
  if (Array.isArray(value)) {
    return value[0]
  }

  return value
}

export function sanitizeCallbackURL(
  value: string | string[] | null | undefined,
  fallback = DEFAULT_AUTH_REDIRECT,
) {
  const rawValue = getStringValue(value)?.trim()

  if (!rawValue) {
    return fallback
  }

  if (!rawValue.startsWith('/') || rawValue.startsWith('//')) {
    return fallback
  }

  try {
    const url = new URL(rawValue, 'http://localhost')

    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}

export function buildSignInRedirectURL(callbackURL: string) {
  const url = new URL(SIGN_IN_PATH, 'http://localhost')
  const safeCallbackURL = sanitizeCallbackURL(callbackURL)

  if (safeCallbackURL !== DEFAULT_AUTH_REDIRECT) {
    url.searchParams.set(AUTH_CALLBACK_SEARCH_PARAM, safeCallbackURL)
  }

  return `${url.pathname}${url.search}`
}
