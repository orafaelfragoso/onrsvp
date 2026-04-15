import { Skeleton } from '@/shared/components/ui/skeleton'

function TopCards({ count = 3 }: { count?: number }) {
  const cardKeys = ['card-a', 'card-b', 'card-c', 'card-d'].slice(0, count)

  return (
    <div className="grid auto-rows-min gap-4 md:grid-cols-3">
      {cardKeys.map((key) => (
        <div key={key} className="aspect-video rounded-xl bg-muted/50" />
      ))}
    </div>
  )
}

function SplitPanels() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="min-h-[22rem] rounded-xl bg-muted/50" />
      <div className="grid auto-rows-fr gap-4">
        <div className="min-h-[10.5rem] rounded-xl bg-muted/50" />
        <div className="min-h-[10.5rem] rounded-xl bg-muted/50" />
      </div>
    </div>
  )
}

function TallPanel() {
  return <div className="min-h-screen flex-1 rounded-xl bg-muted/50 md:min-h-min" />
}

function PageFrame({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
}

function MetricCardSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 bg-card/70">
      <div className="space-y-3 p-6 pb-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="p-6 pt-0">
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  )
}

function EventDetailListSkeleton({ rows = 3 }: { rows?: number }) {
  const rowKeys = Array.from({ length: rows }, (_, index) => `row-${index}`)

  return (
    <div className="flex flex-col gap-3">
      {rowKeys.map((key) => (
        <div key={key} className="rounded-xl border border-border/60 bg-background/40 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-36" />
            </div>
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardOverviewSkeletonPage() {
  return (
    <PageFrame>
      <TopCards />
      <TallPanel />
    </PageFrame>
  )
}

export function DashboardEventsSkeletonPage() {
  return (
    <PageFrame>
      <TopCards />
      <SplitPanels />
      <TallPanel />
    </PageFrame>
  )
}

export function DashboardRsvpsSkeletonPage() {
  return (
    <PageFrame>
      <TopCards count={2} />
      <SplitPanels />
      <TallPanel />
    </PageFrame>
  )
}

export function DashboardActivityLogsSkeletonPage() {
  return (
    <PageFrame>
      <TopCards count={2} />
      <TallPanel />
    </PageFrame>
  )
}

export function DashboardDetailSkeletonPage() {
  return (
    <PageFrame>
      <div className="rounded-xl border border-border/60 bg-card/70">
        <div className="flex flex-col gap-4 p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-1 flex-col gap-3">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-full max-w-xl" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-xl border border-border/60 bg-card/70">
          <div className="space-y-3 p-6 pb-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="p-6 pt-0">
            <EventDetailListSkeleton />
          </div>
        </div>
        <div className="rounded-xl border border-border/60 bg-card/70">
          <div className="space-y-3 p-6 pb-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-60" />
          </div>
          <div className="p-6 pt-0">
            <EventDetailListSkeleton rows={2} />
          </div>
        </div>
      </div>
    </PageFrame>
  )
}
