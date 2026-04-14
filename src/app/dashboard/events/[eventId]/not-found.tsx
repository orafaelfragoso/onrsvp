import Link from 'next/link'

import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'

export default function EventDetailNotFound() {
  return (
    <div className="flex flex-1 flex-col px-4 py-4 pt-0">
      <Card className="border-border/60 bg-card/70">
        <CardHeader>
          <CardTitle>Event not found</CardTitle>
          <CardDescription>
            This event does not exist or is not available in your organizer workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button render={<Link href="/dashboard/events" />} nativeButton={false} variant="outline">
            Back to events
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
