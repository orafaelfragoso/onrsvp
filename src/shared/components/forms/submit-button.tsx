import type * as React from 'react'

import { Button } from '@/shared/components/ui/button'

type SubmitButtonProps = React.ComponentProps<typeof Button> & {
  isPending?: boolean
  pendingText?: string
}

function SubmitButton({
  children,
  disabled,
  isPending = false,
  pendingText = 'Please wait...',
  ...props
}: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={disabled || isPending} aria-busy={isPending} {...props}>
      {isPending ? pendingText : children}
    </Button>
  )
}

export { SubmitButton }
