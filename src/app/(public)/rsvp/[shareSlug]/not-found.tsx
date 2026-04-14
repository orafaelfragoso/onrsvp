import Link from 'next/link'

import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'

export default function PublicRsvpNotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6 text-foreground">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>This RSVP page is unavailable</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            The event link may have been removed or entered incorrectly.
          </p>
          <div>
            <Button nativeButton={false} render={<Link href="/" />}>
              Back to events
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
