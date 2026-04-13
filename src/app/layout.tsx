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
    <html lang="en" className={cn('font-sans', 'font-sans', 'font-sans', inter.variable)}>
      <body className="bg-neutral-950 text-neutral-50 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
