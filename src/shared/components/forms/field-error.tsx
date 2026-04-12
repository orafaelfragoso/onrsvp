import { cn } from '@/shared/lib/utils'

function toMessages(errors: unknown[] | null | undefined) {
  if (!errors?.length) {
    return []
  }

  return errors
    .flatMap((error) => {
      if (!error) {
        return []
      }

      if (typeof error === 'string') {
        return [error]
      }

      if (typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
        return [error.message]
      }

      return []
    })
    .filter((message, index, messages) => messages.indexOf(message) === index)
}

function FieldError({ className, errors }: { className?: string; errors?: unknown[] | null }) {
  const [message] = toMessages(errors)

  if (!message) {
    return null
  }

  return (
    <p role="alert" className={cn('text-sm font-medium text-destructive', className)}>
      {message}
    </p>
  )
}

export { FieldError, toMessages as getFormMessages }
