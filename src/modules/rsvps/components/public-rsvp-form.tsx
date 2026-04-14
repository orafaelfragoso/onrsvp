'use client'

import { useForm } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'

import { submitRsvpSchema } from '@/modules/rsvps/lib/schemas'
import type { PublicRsvpEvent, PublicRsvpSubmission } from '@/modules/rsvps/server/service'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { formatCapacitySummary } from '@/shared/lib/event-presentation'
import { useTRPCClient } from '@/trpc/react'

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

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Could not complete your RSVP. Please try again.'
}

export function PublicRsvpForm({ event }: { event: PublicRsvpEvent }) {
  const router = useRouter()
  const trpcClient = useTRPCClient()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<PublicRsvpSubmission | null>(null)
  const [isTransitionPending, startTransition] = useTransition()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inFlightRef = useRef<Promise<PublicRsvpSubmission | undefined> | null>(null)
  const isFull = event.remainingCapacity === 0
  const form = useForm({
    defaultValues: {
      shareSlug: event.shareSlug,
      name: '',
      email: '',
    },
    validators: {
      onBlur: submitRsvpSchema,
      onSubmit: submitRsvpSchema,
    },
    onSubmit: async ({ value }) => {
      if (inFlightRef.current) {
        return inFlightRef.current
      }

      const promise = (async () => {
        setIsSubmitting(true)
        setError(null)

        try {
          const submission = await trpcClient.rsvps.submit.mutate(submitRsvpSchema.parse(value))

          setSuccess(submission)
          form.reset()
          startTransition(() => {
            router.refresh()
          })

          return submission
        } catch (submissionError) {
          setError(getErrorMessage(submissionError))
          return
        } finally {
          inFlightRef.current = null
          setIsSubmitting(false)
        }
      })()

      inFlightRef.current = promise

      return promise
    },
  })

  if (success) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>RSVP confirmed</CardTitle>
          <FieldDescription>
            {success.guestName}, your spot is reserved. Bring this code on arrival.
          </FieldDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="rounded-lg border border-border bg-muted/40 p-4">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Check-in code
            </div>
            <div className="mt-2 font-mono text-3xl font-semibold tracking-[0.2em]">
              {success.checkInCode ?? 'Pending'}
            </div>
          </div>
          <FieldDescription>
            A confirmation is now tied to {success.guestEmail}. If you need to use a different
            email, submit a new RSVP before the event fills up.
          </FieldDescription>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSuccess(null)
              setError(null)
            }}
          >
            RSVP another guest
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reserve your spot</CardTitle>
        <FieldDescription>
          {formatCapacitySummary(event.confirmedRsvpCount, event.capacity, event.remainingCapacity)}
        </FieldDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <input type="hidden" name="shareSlug" value={form.state.values.shareSlug} readOnly />
          <FieldGroup>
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
                    autoComplete="name"
                    autoCorrect="off"
                    disabled={isFull}
                    enterKeyHint="next"
                    required
                    spellCheck={false}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(inputEvent) => {
                      setError(null)
                      field.handleChange(inputEvent.target.value)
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
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="email"
                    placeholder="jane@example.com"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect="off"
                    disabled={isFull}
                    enterKeyHint="done"
                    inputMode="email"
                    required
                    spellCheck={false}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(inputEvent) => {
                      setError(null)
                      field.handleChange(inputEvent.target.value)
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
              {isFull ? (
                <FieldDescription>
                  This event has reached capacity. You can still review the details, but new RSVPs
                  are closed for now.
                </FieldDescription>
              ) : (
                <FieldDescription>
                  Use the same guest name and email you want tied to the event check-in record.
                </FieldDescription>
              )}
              <Button disabled={isFull || isSubmitting || isTransitionPending} type="submit">
                {isSubmitting || isTransitionPending ? 'Confirming...' : 'Confirm RSVP'}
              </Button>
              <FieldError
                errors={error ? [{ message: error }] : toFieldErrors(form.state.errors)}
              />
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
