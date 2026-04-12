'use client'

import { useForm } from '@tanstack/react-form'
import Link from 'next/link'

import { useSignUp } from '@/modules/auth/hooks/use-sign-up'
import { SIGN_IN_PATH } from '@/modules/auth/lib/constants'
import { signUpSchema } from '@/modules/auth/lib/schemas'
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

export function SignupForm({
  callbackURL,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  callbackURL?: string
}) {
  const { error, isPending, setError, signUp } = useSignUp()
  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      callbackURL,
    },
    validators: {
      onBlur: signUpSchema,
      onSubmit: signUpSchema,
    },
    onSubmit: async ({ value }) => {
      await signUp(signUpSchema.parse(value))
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
                <h1 className="text-2xl font-bold">Create your account</h1>
                <p className="text-sm text-balance text-muted-foreground">
                  Enter your email below to create your account
                </p>
              </div>
              <form.Field name="name">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      placeholder="Jane Doe"
                      autoCapitalize="words"
                      required
                      autoComplete="name"
                      autoCorrect="off"
                      spellCheck={false}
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
              <form.Field name="email">
                {(field) => {
                  const errors = field.state.meta.isTouched
                    ? toFieldErrors(field.state.meta.errors)
                    : []

                  return (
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
                      {errors.length > 0 ? (
                        <FieldError errors={errors} />
                      ) : (
                        <FieldDescription>
                          We&apos;ll use this to contact you. We will not share your email with
                          anyone else.
                        </FieldDescription>
                      )}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="password">
                {(field) => {
                  const errors = field.state.meta.isTouched
                    ? toFieldErrors(field.state.meta.errors)
                    : []

                  return (
                    <Field>
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="password"
                        autoCapitalize="none"
                        required
                        autoComplete="new-password"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="next"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(event) => {
                          setError(null)
                          field.handleChange(event.target.value)
                        }}
                      />
                      {errors.length > 0 ? (
                        <FieldError errors={errors} />
                      ) : (
                        <FieldDescription>Must be at least 8 characters long.</FieldDescription>
                      )}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="confirmPassword">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      autoCapitalize="none"
                      required
                      autoComplete="new-password"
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
                  Create Account
                </Button>
                <FieldError
                  errors={error ? [{ message: error }] : toFieldErrors(form.state.errors)}
                />
              </Field>
              <FieldDescription className="text-center">
                Already have an account? <Link href={SIGN_IN_PATH}>Sign in</Link>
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
