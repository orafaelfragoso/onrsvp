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
      <TopCards />
      <SplitPanels />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-h-[18rem] rounded-xl bg-muted/50" />
        <div className="min-h-[18rem] rounded-xl bg-muted/50" />
      </div>
      <TallPanel />
    </PageFrame>
  )
}
