'use client'

import { Fragment } from 'react'
import { RiAddLine } from '@remixicon/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { AuthUser } from '@/modules/auth/lib/types'
import {
  getDashboardBreadcrumbs,
  type DashboardBreadcrumbItem,
} from '@/modules/dashboard/lib/navigation'
import { AppSidebar } from '@/shared/components/app-sidebar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/components/ui/breadcrumb'
import { Button } from '@/shared/components/ui/button'
import { Separator } from '@/shared/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/components/ui/sidebar'

import {
  DashboardBreadcrumbProvider,
  useDashboardBreadcrumbItems,
} from './dashboard-breadcrumbs'
import { EventEditorDrawer } from './event-editor-drawer'

export function DashboardShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  return (
    <DashboardBreadcrumbProvider>
      <DashboardShellContent user={user}>{children}</DashboardShellContent>
    </DashboardBreadcrumbProvider>
  )
}

function DashboardShellContent({
  user,
  children,
}: {
  user: AuthUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const breadcrumbContext = useDashboardBreadcrumbItems()
  const isOverview = pathname === '/dashboard'
  const showCreateEventAction = pathname === '/dashboard/events'
  const breadcrumbItems: DashboardBreadcrumbItem[] =
    breadcrumbContext?.items ??
    breadcrumbContext?.optimisticItemsByPath[pathname] ??
    getDashboardBreadcrumbs(pathname)

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 text-foreground" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumbItems.map((item: DashboardBreadcrumbItem, index: number) => {
                  const isLastItem = index === breadcrumbItems.length - 1

                  return (
                    <Fragment key={`${item.label}-${item.href ?? index}`}>
                      <BreadcrumbItem className={index === 0 ? 'hidden md:block' : undefined}>
                        {item.href && !isLastItem ? (
                          <BreadcrumbLink render={<Link href={item.href} />}>
                            {item.label}
                          </BreadcrumbLink>
                        ) : (
                          <BreadcrumbPage>{item.label}</BreadcrumbPage>
                        )}
                      </BreadcrumbItem>
                      {!isLastItem ? (
                        <BreadcrumbSeparator
                          className={index === 0 && !isOverview ? 'hidden md:block' : undefined}
                        />
                      ) : null}
                    </Fragment>
                  )
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          {showCreateEventAction ? (
            <div className="ml-auto px-3">
              <EventEditorDrawer
                mode="create"
                trigger={
                  <Button size="sm">
                    <RiAddLine data-icon="inline-start" />
                    Create Event
                  </Button>
                }
              />
            </div>
          ) : null}
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
