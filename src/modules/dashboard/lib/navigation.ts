import { RiCalendarEventLine, RiHome5Line } from '@remixicon/react'
import type { Route } from 'next'

export type DashboardBreadcrumbItem = {
  label: string
  href?: Route
}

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

export function getDashboardBreadcrumbs(pathname: string): DashboardBreadcrumbItem[] {
  if (pathname === '/dashboard') {
    return [{ label: 'Dashboard' }]
  }

  if (pathname === '/dashboard/events') {
    return [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Events' },
    ]
  }

  if (pathname.startsWith('/dashboard/events/')) {
    return [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Events', href: '/dashboard/events' },
      { label: 'Event Details' },
    ]
  }

  return [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Workspace' },
  ]
}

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
