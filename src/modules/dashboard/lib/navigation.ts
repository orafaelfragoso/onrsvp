import { RiCalendarEventLine, RiHome5Line } from '@remixicon/react'
import type { Route } from 'next'

export const DASHBOARD_HOME_LINK = {
  title: 'Home',
  href: '/dashboard' as Route,
  icon: RiHome5Line,
} as const

export const DASHBOARD_EVENT_LINKS = [
  {
    title: 'Events',
    href: '/dashboard/events' as Route,
    icon: RiCalendarEventLine,
  },
] as const

export function getDashboardPageMeta(pathname: string) {
  if (pathname === '/dashboard') {
    return {
      eyebrow: 'Overview',
      title: 'Dashboard',
      description: 'Monitor event momentum, guest activity, and response health.',
    }
  }

  if (pathname === '/dashboard/events') {
    return {
      eyebrow: 'Events',
      title: 'Events',
      description: 'Track event health, capacity, and launch cadence.',
    }
  }

  if (pathname === '/dashboard/events/new') {
    return {
      eyebrow: 'Events',
      title: 'New Event',
      description: 'Draft and prepare event setup before publishing.',
    }
  }

  if (pathname.match(/^\/dashboard\/events\/[^/]+\/edit$/)) {
    return {
      eyebrow: 'Events',
      title: 'Edit Event',
      description: 'Update event details, timing, and capacity.',
    }
  }

  if (pathname.startsWith('/dashboard/events/')) {
    return {
      eyebrow: 'Events',
      title: 'Event Details',
      description: 'Inspect event-specific details, guests, and operational status.',
    }
  }

  return {
    eyebrow: 'Dashboard',
    title: 'Workspace',
    description: 'Review protected event operations.',
  }
}
