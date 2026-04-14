import { cn } from '@/shared/lib/utils'

import type { DashboardEventStatus } from '../lib/presentation'

export function StatusPill({ status }: { status: DashboardEventStatus }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
        status === 'Scheduled' && 'bg-sky-500/15 text-sky-300',
        status === 'Open guest list' && 'bg-violet-500/15 text-violet-300',
        status === 'Full' && 'bg-amber-500/15 text-amber-300',
        status === 'Past' && 'bg-muted text-muted-foreground',
      )}
    >
      {status}
    </span>
  )
}
