import { format } from 'date-fns'

import { createEventSchema } from '@/modules/events/lib/schemas'

export type EventFormValues = {
  title: string
  description: string
  startsAt: string
  location: string
  capacity: string
}

export type EventFormFieldErrors = Partial<Record<keyof EventFormValues, string>>

export type EventEditorDefaults = {
  title: string
  description: string
  startsAt: Date | null
  location: string
  capacity: number | null
}

export function getDefaultEventEditorValues(
  defaults?: Partial<EventEditorDefaults>,
): EventFormValues {
  return {
    title: defaults?.title ?? '',
    description: defaults?.description ?? '',
    startsAt: defaults?.startsAt ? format(defaults.startsAt, "yyyy-MM-dd'T'HH:mm") : '',
    location: defaults?.location ?? '',
    capacity:
      defaults?.capacity === null || defaults?.capacity === undefined
        ? ''
        : String(defaults.capacity),
  }
}

export function parseEventFormValues(values: EventFormValues) {
  const parsed = createEventSchema.safeParse({
    title: values.title,
    description: values.description,
    startsAt: values.startsAt,
    location: values.location,
    capacity: values.capacity.trim() === '' ? null : Number(values.capacity),
  })

  if (parsed.success) {
    return {
      success: true as const,
      data: parsed.data,
      fieldErrors: {} satisfies EventFormFieldErrors,
    }
  }

  const fieldErrors: EventFormFieldErrors = {}

  for (const issue of parsed.error.issues) {
    const field = issue.path[0]

    if (
      typeof field === 'string' &&
      field in values &&
      !fieldErrors[field as keyof EventFormValues]
    ) {
      fieldErrors[field as keyof EventFormValues] = issue.message
    }
  }

  return {
    success: false as const,
    fieldErrors,
  }
}
