import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'

import type { AuthUser } from '../lib/types'

import { SignOutButton } from './sign-out-button'

export function DashboardSessionCard({ user }: { user: AuthUser }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-10">
      <Card className="w-full border-white/10 bg-slate-950/70">
        <CardHeader>
          <CardTitle>Dashboard access is protected</CardTitle>
          <CardDescription>
            Authentication is active and the dashboard is resolving your Better Auth session on the
            server before rendering.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-2xl border border-border/70 bg-background/60 p-5">
            <p className="text-sm uppercase tracking-[0.18em] text-muted-foreground">
              Signed in as
            </p>
            <p className="mt-2 text-xl font-semibold text-foreground">{user.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          </div>
          <SignOutButton />
        </CardContent>
      </Card>
    </main>
  )
}
