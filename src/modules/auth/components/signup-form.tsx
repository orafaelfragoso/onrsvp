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

import { toFieldErrors } from './field-errors'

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
                <h1 className="text-2xl font-bold">Create your OnRSVP account</h1>
                <p className="text-sm text-balance text-muted-foreground">
                  Start publishing events, collecting RSVPs, and managing guests from one place.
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
                          We&apos;ll use this for your account and won&apos;t share it with anyone
                          else.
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
                        <FieldDescription>
                          Use at least 8 characters so your account stays protected.
                        </FieldDescription>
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
                  Create account
                </Button>
                <FieldError
                  errors={error ? [{ message: error }] : toFieldErrors(form.state.errors)}
                />
              </Field>
              <FieldDescription className="text-center">
                Already using OnRSVP? <Link href={SIGN_IN_PATH}>Sign in</Link>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="hidden bg-muted p-8 md:flex md:flex-col md:justify-between">
            <div className="space-y-4">
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Built for hosts who care about the details
              </p>
              <div className="space-y-3">
                <h2 className="text-3xl font-semibold tracking-tight text-balance">
                  Launch your next event with a clearer RSVP flow.
                </h2>
                <p className="text-sm leading-6 text-muted-foreground">
                  Create your account to manage invites, monitor responses, and keep your guest list
                  organized before doors open.
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Publish event pages guests can understand at a glance.</p>
              <p>See confirmations and remaining capacity without manual follow-up.</p>
              <p>Give your team one dependable place to work on event day.</p>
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
