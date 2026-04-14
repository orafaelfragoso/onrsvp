export function toFieldErrors(errors: unknown[] | null | undefined) {
  return (errors ?? []).flatMap((error) => {
    if (!error) {
      return []
    }

    if (typeof error === 'string') {
      return [{ message: error }]
    }

    if (typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
      return [{ message: error.message }]
    }

    return []
  })
}
