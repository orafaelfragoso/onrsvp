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

function toFieldErrors(errors: unknown[] | null | undefined) {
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
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">Login to your Acme Inc account</p>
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
                    <div className="flex items-center">
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Link
                        href="/auth/sign-in"
                        className="ml-auto text-sm underline-offset-2 hover:underline"
                      >
                        Forgot your password?
                      </Link>
                    </div>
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
                  Login
                </Button>
                <FieldError
                  errors={error ? [{ message: error }] : toFieldErrors(form.state.errors)}
                />
              </Field>
              <FieldDescription className="text-center">
                Don&apos;t have an account? <Link href={SIGN_UP_PATH}>Sign up</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div aria-hidden="true" className="hidden bg-muted md:block" />
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <Link href="/">Terms of Service</Link> and{' '}
        <Link href="/">Privacy Policy</Link>.
      </FieldDescription>
    </div>
  )
}
