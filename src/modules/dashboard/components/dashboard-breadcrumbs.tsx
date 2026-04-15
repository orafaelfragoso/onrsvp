'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

import type { DashboardBreadcrumbItem } from '@/modules/dashboard/lib/navigation'

type DashboardBreadcrumbContextValue = {
  items: DashboardBreadcrumbItem[] | null
  optimisticItemsByPath: Record<string, DashboardBreadcrumbItem[]>
  setItems: React.Dispatch<React.SetStateAction<DashboardBreadcrumbItem[] | null>>
  setOptimisticItems: (pathname: string, items: DashboardBreadcrumbItem[] | null) => void
}

const DashboardBreadcrumbContext = createContext<DashboardBreadcrumbContextValue | null>(null)

export function DashboardBreadcrumbProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<DashboardBreadcrumbItem[] | null>(null)
  const [optimisticItemsByPath, setOptimisticItemsByPath] = useState<
    Record<string, DashboardBreadcrumbItem[]>
  >({})

  const value = useMemo(
    () => ({
      items,
      optimisticItemsByPath,
      setItems,
      setOptimisticItems(pathname: string, nextItems: DashboardBreadcrumbItem[] | null) {
        setOptimisticItemsByPath((current) => {
          if (nextItems === null) {
            const { [pathname]: _removed, ...rest } = current

            return rest
          }

          return {
            ...current,
            [pathname]: nextItems,
          }
        })
      },
    }),
    [items, optimisticItemsByPath],
  )

  return (
    <DashboardBreadcrumbContext.Provider value={value}>
      {children}
    </DashboardBreadcrumbContext.Provider>
  )
}

export function useDashboardBreadcrumbItems() {
  return useContext(DashboardBreadcrumbContext)
}

export function DashboardBreadcrumbSetter({ items }: { items: DashboardBreadcrumbItem[] }) {
  const context = useDashboardBreadcrumbItems()
  const signature = items.map((item) => `${item.label}:${item.href ?? ''}`).join('|')
  const stableItemsRef = useRef<{ signature: string; items: DashboardBreadcrumbItem[] } | null>(
    null,
  )

  if (stableItemsRef.current?.signature !== signature) {
    stableItemsRef.current = { signature, items }
  }

  const stableItems = stableItemsRef.current.items

  useEffect(() => {
    if (!context) {
      return
    }

    context.setItems(stableItems)

    return () => {
      context.setItems((current) => (current === stableItems ? null : current))
    }
  }, [context, stableItems])

  return null
}

export function useOptimisticDashboardBreadcrumbs() {
  return useDashboardBreadcrumbItems()?.setOptimisticItems ?? null
}
