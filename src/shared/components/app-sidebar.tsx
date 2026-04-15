'use client'

import { RiCommandLine } from '@remixicon/react'

import type { AuthUser } from '@/modules/auth/lib/types'
import { DASHBOARD_EVENT_LINKS, DASHBOARD_HOME_LINK } from '@/modules/dashboard/lib/navigation'
import { NavMain } from '@/shared/components/nav-main'
import { NavUser } from '@/shared/components/nav-user'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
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
        <div className="flex items-center gap-2 overflow-hidden rounded-md p-2 text-sm text-sidebar-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-2">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <RiCommandLine className="size-4" />
          </div>
          <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-medium">OnRSVP</span>
            <span className="truncate text-xs">Event operations</span>
          </div>
        </div>
        <SidebarGroup className="p-0">
          <SidebarGroupLabel>Product</SidebarGroupLabel>
          <SidebarGroupContent>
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
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>
      <SidebarContent />
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
