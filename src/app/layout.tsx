import type { Metadata } from 'next'

import { Providers } from './providers'
import './globals.css'
import { Inter } from 'next/font/google'
import { cn } from '@/shared/lib/utils'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'onrsvp',
  description: 'Production-sensible RSVP platform foundation',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn('font-sans', inter.variable)}>
      <body className="bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
