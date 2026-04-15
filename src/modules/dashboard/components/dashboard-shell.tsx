'use client'

import { RiAddLine } from '@remixicon/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { AuthUser } from '@/modules/auth/lib/types'
import { getDashboardPageMeta } from '@/modules/dashboard/lib/navigation'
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

import { EventEditorDrawer } from './event-editor-drawer'

export function DashboardShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const pathname = usePathname()
  const meta = getDashboardPageMeta(pathname)
  const isOverview = pathname === '/dashboard'
  const showCreateEventAction = pathname === '/dashboard/events'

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
                <BreadcrumbItem className="hidden md:block">
                  {isOverview ? (
                    <BreadcrumbPage>Dashboard</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href="/dashboard" />}>Dashboard</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isOverview ? <BreadcrumbSeparator className="hidden md:block" /> : null}
                {!isOverview ? (
                  <BreadcrumbItem>
                    <BreadcrumbPage>{meta.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                ) : null}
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
