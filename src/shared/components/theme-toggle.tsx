'use client'

import { RiMoonLine, RiSunLine } from '@remixicon/react'
import { useTheme } from 'next-themes'
import { useEffect, useId, useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { cn } from '@/shared/lib/utils'

type ThemeToggleProps = {
  className?: string
  variant?: 'icon' | 'menu'
}

export function ThemeToggle({ className, variant = 'icon' }: ThemeToggleProps) {
  const id = useId()
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'
  const nextTheme = isDark ? 'light' : 'dark'

  if (variant === 'icon') {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn('rounded-full', className)}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        disabled={!mounted}
        onClick={() => {
          setTheme(nextTheme)
        }}
      >
        {isDark ? <RiSunLine /> : <RiMoonLine />}
        <span className="sr-only">{isDark ? 'Light mode' : 'Dark mode'}</span>
      </Button>
    )
  }

  const control = (
    <Switch
      id={id}
      checked={isDark}
      disabled={!mounted}
      onCheckedChange={(checked) => {
        setTheme(checked ? 'dark' : 'light')
      }}
      size={variant === 'menu' ? 'sm' : 'default'}
    />
  )

  if (variant === 'menu') {
    return (
      <div
        className={cn('flex items-center justify-between gap-3 rounded-sm px-2 py-1.5', className)}
      >
        <div className="grid gap-0.5">
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            Dark mode
          </label>
          <p className="text-xs text-muted-foreground">Override your device theme.</p>
        </div>
        {control}
      </div>
    )
  }

  return (
    <label
      htmlFor={id}
      className={cn(
        'flex items-center gap-3 rounded-full border border-border/60 bg-card/80 px-3 py-2 text-sm font-medium text-foreground shadow-xs',
        className,
      )}
    >
      <span>Dark mode</span>
      {control}
    </label>
  )
}
