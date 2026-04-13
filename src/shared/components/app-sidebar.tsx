'use client'

import { RiCommandLine } from '@remixicon/react'
import Link from 'next/link'

import type { AuthUser } from '@/modules/auth/lib/types'
import { DASHBOARD_EVENT_LINKS, DASHBOARD_HOME_LINK } from '@/modules/dashboard/lib/navigation'
import { NavMain } from '@/shared/components/nav-main'
import { NavUser } from '@/shared/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/shared/components/ui/sidebar'

export function AppSidebar({
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: AuthUser
}) {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <RiCommandLine className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">OnRSVP</span>
                <span className="truncate text-xs">Event operations</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <NavMain
          items={[
            {
              title: DASHBOARD_HOME_LINK.title,
              href: DASHBOARD_HOME_LINK.href,
              icon: <DASHBOARD_HOME_LINK.icon />,
            },
            ...DASHBOARD_EVENT_LINKS.map((item) => ({
              title: item.title,
              href: item.href,
              icon: <item.icon />,
            })),
          ]}
        />
      </SidebarHeader>
      <SidebarContent />
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
