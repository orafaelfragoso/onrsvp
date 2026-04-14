'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import {
  DEFAULT_EVENT_TIMEZONE,
  getBrowserEventTimeZone,
  getEventTimeZoneOptions,
} from '@/shared/lib/event-time'
import { useTRPCClient } from '@/trpc/react'

import {
  type EventEditorDefaults,
  type EventFormFieldErrors,
  type EventFormValues,
  getDefaultEventEditorValues,
  parseEventFormValues,
} from '../lib/event-form'

export function EventForm({
  mode,
  eventId,
  defaults,
}: {
  mode: 'create' | 'edit'
  eventId?: string
  defaults?: Partial<EventEditorDefaults>
}) {
  const router = useRouter()
  const trpcClient = useTRPCClient()
  const [values, setValues] = useState<EventFormValues>(getDefaultEventEditorValues(defaults))
  const [fieldErrors, setFieldErrors] = useState<EventFormFieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [timeZoneOptions] = useState(() => getEventTimeZoneOptions())

  const pageTitle = mode === 'create' ? 'Create event' : 'Edit event'
  const pageDescription =
    mode === 'create'
      ? 'Set up a new event and start collecting RSVPs from the dashboard.'
      : 'Update the event details shown to guests and organizers.'
  const submitLabel = mode === 'create' ? 'Create event' : 'Save changes'
  const cancelHref = (
    mode === 'create' ? '/dashboard/events' : `/dashboard/events/${eventId}`
  ) as Route

  useEffect(() => {
    if (mode !== 'create' || defaults?.timezone) {
      return
    }

    const browserTimeZone = getBrowserEventTimeZone()

    setValues((current) =>
      current.timezone === DEFAULT_EVENT_TIMEZONE
        ? {
            ...current,
            timezone: browserTimeZone,
          }
        : current,
    )
  }, [defaults?.timezone, mode])

  function updateValue<K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }))
    setFieldErrors((current) => ({
      ...current,
      [key]: undefined,
    }))
  }

  function handleSubmit(formData: FormData) {
    const nextValues: EventFormValues = {
      title: String(formData.get('title') ?? ''),
      description: String(formData.get('description') ?? ''),
      startsAt: String(formData.get('startsAt') ?? ''),
      location: String(formData.get('location') ?? ''),
      capacity: String(formData.get('capacity') ?? ''),
      timezone: String(formData.get('timezone') ?? ''),
    }

    setValues(nextValues)
    setFormError(null)

    const parsed = parseEventFormValues(nextValues)

    if (!parsed.success) {
      setFieldErrors(parsed.fieldErrors)
      return
    }

    setFieldErrors({})

    setIsPending(true)

    ;(async () => {
      try {
        const event =
          mode === 'create'
            ? await trpcClient.events.create.mutate(parsed.data)
            : await trpcClient.events.update.mutate({
                eventId: eventId ?? '',
                ...parsed.data,
              })

        router.push(`/dashboard/events/${event.id}`)
        router.refresh()
      } catch (error) {
        setFormError(error instanceof Error ? error.message : 'Could not save this event.')
      } finally {
        setIsPending(false)
      }
    })()
  }

  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-4 pt-0">
      <Card className="border-border/60 bg-card/70">
        <CardHeader>
          <CardTitle>{pageTitle}</CardTitle>
          <CardDescription>{pageDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-6"
            onSubmit={(event) => {
              event.preventDefault()
              handleSubmit(new FormData(event.currentTarget))
            }}
          >
            {formError ? (
              <Alert variant="destructive">
                <AlertTitle>Could not save event</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup>
              <Field data-invalid={Boolean(fieldErrors.title) || undefined}>
                <FieldLabel htmlFor="title">Title</FieldLabel>
                <FieldContent>
                  <Input
                    id="title"
                    name="title"
                    value={values.title}
                    onChange={(event) => updateValue('title', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.title) || undefined}
                    placeholder="Spring partner summit"
                    disabled={isPending}
                  />
                  <FieldDescription>Give the event a short, clear public title.</FieldDescription>
                  <FieldError>{fieldErrors.title}</FieldError>
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.description) || undefined}>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <FieldContent>
                  <Textarea
                    id="description"
                    name="description"
                    value={values.description}
                    onChange={(event) => updateValue('description', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.description) || undefined}
                    placeholder="Invite-only dinner for founders, operators, and close partners."
                    disabled={isPending}
                    rows={5}
                  />
                  <FieldDescription>
                    Describe what guests should expect from the event.
                  </FieldDescription>
                  <FieldError>{fieldErrors.description}</FieldError>
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.startsAt) || undefined}>
                <FieldLabel htmlFor="startsAt">Start date and time</FieldLabel>
                <FieldContent>
                  <Input
                    id="startsAt"
                    name="startsAt"
                    type="datetime-local"
                    value={values.startsAt}
                    onChange={(event) => updateValue('startsAt', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.startsAt) || undefined}
                    disabled={isPending}
                  />
                  <FieldDescription>The time guests should arrive for the event.</FieldDescription>
                  <FieldError>{fieldErrors.startsAt}</FieldError>
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.timezone) || undefined}>
                <FieldLabel htmlFor="timezone">Time zone</FieldLabel>
                <FieldContent>
                  <select
                    id="timezone"
                    name="timezone"
                    value={values.timezone}
                    onChange={(event) => updateValue('timezone', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.timezone) || undefined}
                    className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
                    disabled={isPending}
                  >
                    {timeZoneOptions.map((timeZone) => (
                      <option key={timeZone} value={timeZone}>
                        {timeZone}
                      </option>
                    ))}
                  </select>
                  <FieldDescription>
                    Store the event in its local time zone so every viewer sees a consistent
                    schedule.
                  </FieldDescription>
                  <FieldError>{fieldErrors.timezone}</FieldError>
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.location) || undefined}>
                <FieldLabel htmlFor="location">Location</FieldLabel>
                <FieldContent>
                  <Input
                    id="location"
                    name="location"
                    value={values.location}
                    onChange={(event) => updateValue('location', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.location) || undefined}
                    placeholder="Sao Paulo, SP"
                    disabled={isPending}
                  />
                  <FieldDescription>
                    Use the venue name, city, or access instructions.
                  </FieldDescription>
                  <FieldError>{fieldErrors.location}</FieldError>
                </FieldContent>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.capacity) || undefined}>
                <FieldLabel htmlFor="capacity">Capacity</FieldLabel>
                <FieldContent>
                  <Input
                    id="capacity"
                    name="capacity"
                    type="number"
                    min={1}
                    value={values.capacity}
                    onChange={(event) => updateValue('capacity', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.capacity) || undefined}
                    placeholder="Leave blank for an open guest list"
                    disabled={isPending}
                  />
                  <FieldDescription>
                    Leave blank if the event should accept an unlimited number of confirmed guests.
                  </FieldDescription>
                  <FieldError>{fieldErrors.capacity}</FieldError>
                </FieldContent>
              </Field>
            </FieldGroup>

            <div className="flex items-center justify-between border-t border-border/60 pt-6">
              <Button
                render={<Link href={cancelHref} />}
                nativeButton={false}
                variant="outline"
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving...' : submitLabel}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
