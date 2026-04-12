import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'

import { getFormMessages } from './field-error'

function FormError({ error, errors }: { error?: string | null; errors?: unknown[] | null }) {
  const [message] = error ? [error] : getFormMessages(errors)

  if (!message) {
    return null
  }

  return (
    <Alert variant="destructive">
      <AlertTitle>Authentication failed</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

export { FormError }
