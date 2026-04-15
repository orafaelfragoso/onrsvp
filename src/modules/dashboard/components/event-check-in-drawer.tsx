'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'

import { checkInByCodeSchema } from '@/modules/rsvps/lib/schemas'
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet'
import { useTRPCClient } from '@/trpc/react'

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Could not check in this guest. Please try again.'
}

function getFieldError(code: string, eventId: string) {
  const parsed = checkInByCodeSchema.safeParse({
    eventId,
    checkInCode: code,
  })

  if (parsed.success) {
    return {
      data: parsed.data,
      fieldError: null,
    }
  }

  return {
    data: null,
    fieldError: parsed.error.flatten().fieldErrors.checkInCode?.[0] ?? 'Check-in code is required.',
  }
}

export function EventCheckInDrawer({
  eventId,
  eventTitle,
}: {
  eventId: string
  eventTitle?: string
}) {
  const router = useRouter()
  const trpcClient = useTRPCClient()
  const [open, setOpen] = useState(false)
  const [checkInCode, setCheckInCode] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{
    checkInCode: string
    guestName: string
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTransitionPending, startTransition] = useTransition()
  const inFlightRef = useRef<Promise<void> | null>(null)
  const isBusy = isSubmitting || isTransitionPending

  function resetState() {
    setCheckInCode('')
    setFieldError(null)
    setFormError(null)
    setSuccess(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      resetState()
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (inFlightRef.current) {
      await inFlightRef.current
      return
    }

    setFieldError(null)
    setFormError(null)
    setSuccess(null)

    const parsed = getFieldError(checkInCode, eventId)

    if (!parsed.data) {
      setFieldError(parsed.fieldError)
      return
    }

    setCheckInCode(parsed.data.checkInCode)

    const promise = (async () => {
      setIsSubmitting(true)

      try {
        const checkedInRsvp = await trpcClient.rsvps.checkInByCode.mutate(parsed.data)

        setSuccess({
          checkInCode: parsed.data.checkInCode,
          guestName: checkedInRsvp.guestName,
        })

        startTransition(() => {
          router.refresh()
        })
      } catch (error) {
        setFormError(getErrorMessage(error))
      } finally {
        inFlightRef.current = null
        setIsSubmitting(false)
      }
    })()

    inFlightRef.current = promise

    await promise
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Check in guest
      </Button>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader className="pr-14">
            <SheetTitle>Check in guest</SheetTitle>
            <SheetDescription>
              {eventTitle
                ? `Enter the RSVP code from ${eventTitle}'s public confirmation page to mark the guest as arrived.`
                : 'Enter the RSVP code from the public confirmation page to mark the guest as arrived.'}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-6 px-4 pb-4">
            {success ? (
              <div className="flex flex-1 flex-col gap-4">
                <Alert>
                  <AlertTitle>Guest checked in</AlertTitle>
                  <AlertDescription>
                    {success.guestName} has been checked in. Code {success.checkInCode} can no
                    longer be used for this event.
                  </AlertDescription>
                </Alert>
                <div className="rounded-lg border border-border/70 bg-muted/30 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Checked-in code
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tracking-[0.2em] text-foreground">
                    {success.checkInCode}
                  </p>
                </div>
                <FieldDescription>
                  The recent RSVP list and activity log will refresh automatically in the
                  background.
                </FieldDescription>
                <SheetFooter className="px-0 pb-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      resetState()
                    }}
                  >
                    Check in another guest
                  </Button>
                </SheetFooter>
              </div>
            ) : (
              <form className="flex flex-1 flex-col gap-6" onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field data-invalid={Boolean(fieldError) || undefined}>
                    <FieldLabel htmlFor="check-in-code">RSVP code</FieldLabel>
                    <FieldContent>
                      <Input
                        id="check-in-code"
                        name="checkInCode"
                        type="text"
                        value={checkInCode}
                        onChange={(inputEvent) => {
                          setCheckInCode(inputEvent.target.value)
                          setFieldError(null)
                          setFormError(null)
                        }}
                        aria-invalid={Boolean(fieldError) || undefined}
                        autoCapitalize="characters"
                        autoCorrect="off"
                        disabled={isBusy}
                        placeholder="ABC123"
                        spellCheck={false}
                      />
                      <FieldDescription>
                        Use the code shown to the guest after they RSVP on the public event page.
                      </FieldDescription>
                      <FieldError>{fieldError}</FieldError>
                    </FieldContent>
                  </Field>
                  {formError ? (
                    <Alert variant="destructive">
                      <AlertTitle>Could not check in guest</AlertTitle>
                      <AlertDescription>{formError}</AlertDescription>
                    </Alert>
                  ) : null}
                </FieldGroup>

                <SheetFooter className="px-0 pb-0">
                  <Button type="submit" disabled={isBusy}>
                    {isBusy ? 'Checking in...' : 'Check in guest'}
                  </Button>
                </SheetFooter>
              </form>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
