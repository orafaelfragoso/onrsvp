'use client'

import { useRouter } from 'next/navigation'
import React, { useState } from 'react'

import type { EventEditorDefaults } from '@/modules/dashboard/lib/event-form'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet'

import { EventForm } from './event-form'

function getDrawerCopy(mode: 'create' | 'edit') {
  if (mode === 'create') {
    return {
      title: 'Create event',
      description: 'Set up a new event and start collecting RSVPs from the dashboard.',
    }
  }

  return {
    title: 'Edit event',
    description: 'Update the event details shown to guests and organizers.',
  }
}

function composeClickHandlers(
  originalOnClick: React.MouseEventHandler<HTMLElement> | undefined,
  nextOnClick: React.MouseEventHandler<HTMLElement>,
) {
  return (event: React.MouseEvent<HTMLElement>) => {
    originalOnClick?.(event)

    if (!event.defaultPrevented) {
      nextOnClick(event)
    }
  }
}

export function EventEditorDrawer({
  mode,
  trigger,
  eventId,
  defaults,
}: {
  mode: 'create' | 'edit'
  trigger: React.ReactElement<{ onClick?: React.MouseEventHandler<HTMLElement> }>
  eventId?: string
  defaults?: Partial<EventEditorDefaults>
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [formInstanceKey, setFormInstanceKey] = useState(0)
  const copy = getDrawerCopy(mode)

  function openDrawer() {
    setFormInstanceKey((current) => current + 1)
    setOpen(true)
  }

  return (
    <>
      {React.cloneElement(trigger, {
        onClick: composeClickHandlers(trigger.props.onClick, openDrawer),
      })}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-xl">
          <SheetHeader className="pr-14">
            <SheetTitle>{copy.title}</SheetTitle>
            <SheetDescription>{copy.description}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-1 flex-col overflow-y-auto px-4 pb-4">
            <EventForm
              key={`${mode}-${eventId ?? 'create'}-${formInstanceKey}`}
              mode={mode}
              eventId={eventId}
              defaults={defaults}
              onSuccess={() => {
                setOpen(false)
                router.refresh()
              }}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
