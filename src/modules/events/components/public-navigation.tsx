import Link from 'next/link'

import type { AuthUser } from '@/modules/auth/lib/types'
import { ThemeToggle } from '@/shared/components/theme-toggle'
import { Button } from '@/shared/components/ui/button'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from '@/shared/components/ui/navigation-menu'
import { PublicUserDropdown } from './public-user-dropdown'

export function PublicNavigation({ user }: { user: AuthUser | null }) {
  return (
    <header className="w-full border-b border-border/60 bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <NavigationMenu aria-label="Primary" className="w-full max-w-none">
          <NavigationMenuList className="w-full justify-between gap-4 py-4">
            <NavigationMenuItem>
              <div className="flex items-center gap-4">
                <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
                  OnRSVP
                </Link>
                <Link
                  href="/"
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Home
                </Link>
              </div>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <div className="flex items-center justify-end gap-2">
                <ThemeToggle />
                {user ? (
                  <PublicUserDropdown user={user} />
                ) : (
                  <>
                    <Button
                      variant="ghost"
                      nativeButton={false}
                      render={<Link href="/auth/sign-in" />}
                    >
                      Sign in
                    </Button>
                    <Button nativeButton={false} render={<Link href="/auth/sign-up" />}>
                      Sign up
                    </Button>
                  </>
                )}
              </div>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </header>
  )
}
