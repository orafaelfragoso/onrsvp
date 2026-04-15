'use client'

import { RiCalendarEventLine, RiLayoutGridLine, RiLogoutBoxLine } from '@remixicon/react'
import type { Route } from 'next'
import { useRouter } from 'next/navigation'

import { useSignOut } from '@/modules/auth/hooks/use-sign-out'
import type { AuthUser } from '@/modules/auth/lib/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'

const DASHBOARD_PATH = '/dashboard' satisfies Route
const EVENTS_PATH = '/dashboard/events' satisfies Route

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function PublicUserDropdown({ user }: { user: AuthUser }) {
  const router = useRouter()
  const { signOut, isPending } = useSignOut()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${user.name} menu`}
        render={<Button variant="ghost" size="icon" className="rounded-full" />}
      >
        <Avatar className="size-9">
          <AvatarImage src={user.image ?? undefined} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56 rounded-lg" sideOffset={8}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar>
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs">{user.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => {
              router.push(DASHBOARD_PATH)
            }}
          >
            <RiLayoutGridLine />
            Dashboard
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              router.push(EVENTS_PATH)
            }}
          >
            <RiCalendarEventLine />
            Events
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isPending}
            onClick={() => {
              void signOut()
            }}
          >
            <RiLogoutBoxLine />
            {isPending ? 'Signing out...' : 'Sign out'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
