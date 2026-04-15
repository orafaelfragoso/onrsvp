'use client'

import { useForm } from '@tanstack/react-form'
import Link from 'next/link'

import { useSignIn } from '@/modules/auth/hooks/use-sign-in'
import { SIGN_UP_PATH } from '@/modules/auth/lib/constants'
import { signInSchema } from '@/modules/auth/lib/schemas'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent } from '@/shared/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/lib/utils'

import { toFieldErrors } from './field-errors'

export function LoginForm({
  callbackURL,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  callbackURL?: string
}) {
  const { error, isPending, setError, signIn } = useSignIn()
  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
      callbackURL,
    },
    validators: {
      onBlur: signInSchema,
      onSubmit: signInSchema,
    },
    onSubmit: async ({ value }) => {
      await signIn(signInSchema.parse(value))
    },
  })

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form
            className="p-6 md:p-8"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <input
              type="hidden"
              name="callbackURL"
              value={form.state.values.callbackURL ?? ''}
              readOnly
            />
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Welcome back to OnRSVP</h1>
                <p className="text-balance text-muted-foreground">
                  Sign in to track confirmations, manage guest lists, and keep every event running
                  smoothly.
                </p>
              </div>
              <form.Field name="email">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="m@example.com"
                      autoCapitalize="none"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      spellCheck={false}
                      inputMode="email"
                      enterKeyHint="next"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        setError(null)
                        field.handleChange(event.target.value)
                      }}
                    />
                    <FieldError
                      errors={
                        field.state.meta.isTouched ? toFieldErrors(field.state.meta.errors) : []
                      }
                    />
                  </Field>
                )}
              </form.Field>
              <form.Field name="password">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      autoCapitalize="none"
                      required
                      autoComplete="current-password"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="done"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        setError(null)
                        field.handleChange(event.target.value)
                      }}
                    />
                    <FieldError
                      errors={
                        field.state.meta.isTouched ? toFieldErrors(field.state.meta.errors) : []
                      }
                    />
                  </Field>
                )}
              </form.Field>
              <Field>
                <Button type="submit" disabled={isPending}>
                  Sign in
                </Button>
                <FieldError
                  errors={error ? [{ message: error }] : toFieldErrors(form.state.errors)}
                />
              </Field>
              <FieldDescription className="text-center">
                New here? <Link href={SIGN_UP_PATH}>Create an account</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="hidden bg-muted p-8 md:flex md:flex-col md:justify-between">
            <div className="space-y-4">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Event operations, without the spreadsheet
              </p>
              <div className="space-y-3">
                <h2 className="text-3xl font-semibold tracking-tight text-balance">
                  Keep every RSVP in motion from invite to check-in.
                </h2>
                <p className="text-sm leading-6 text-muted-foreground">
                  OnRSVP gives your team one place to publish events, watch responses come in, and
                  stay organized on the day guests arrive.
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Share RSVP pages that feel polished from the first click.</p>
              <p>Track guest counts and capacity before they turn into surprises.</p>
              <p>Move from planning to check-in with one clean dashboard.</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By continuing, you agree to our <Link href="/">Terms of Service</Link> and{' '}
        <Link href="/">Privacy Policy</Link>.
      </FieldDescription>
    </div>
  )
}
