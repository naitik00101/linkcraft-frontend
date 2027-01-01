"use client"

/**
 * Paged list with 'Load more'. Changing the key (filters/search) resets to page 1; reload() refetches from the start.
 */

import * as React from "react"
import type { Paged } from "@linkcraft/contracts"

import { errorMessage } from "@/lib/api/client"

interface PagedState<T> {
  items: T[]
  total: number
  loading: boolean
  error: string | null
  hasMore: boolean
  loadMore: () => void
  reload: () => void
}

/**
 * Loads page 1 for `key` and appends further pages on demand.
 * A new key (new filters) starts over; responses for an old key are ignored.
 */
export function usePaged<T>(
  fetchPage: (page: number, options: { signal: AbortSignal }) => Promise<Paged<T>>,
  key: string,
  enabled = true
): PagedState<T> {
  const [items, setItems] = React.useState<T[]>([])
  const [total, setTotal] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(enabled)
  const [error, setError] = React.useState<string | null>(null)
  const [tick, setTick] = React.useState(0)
  const fetchRef = React.useRef(fetchPage)
  fetchRef.current = fetchPage

  // Filters changed (or a reload was asked for): go back to page 1. The fetch effect below then
  // runs again with page 1, and the stale run for the old page is ignored by its `current` flag.
  const resetKey = `${key}#${tick}`
  const lastReset = React.useRef(resetKey)
  if (lastReset.current !== resetKey) {
    lastReset.current = resetKey
    if (page !== 1) setPage(1)
  }

  React.useEffect(() => {
    if (!enabled) {
      setItems([])
      setTotal(0)
      setLoading(false)
      return
    }
    // `current` goes false when filters change or the component unmounts, so a slow old response can never overwrite newer results.
    let current = true
    const controller = new AbortController()
    // console.debug("[usePaged] fetch", { key, page })
    setLoading(true)
    setError(null)
    fetchRef
      .current(page, { signal: controller.signal })
      .then((result) => {
        if (!current) return
        setItems((prev) => (page === 1 ? result.items : [...prev, ...result.items]))
        setTotal(result.total)
        setError(null)
      })
      .catch((e: unknown) => current && setError(errorMessage(e)))
      .finally(() => current && setLoading(false))
    return () => {
      current = false
      controller.abort()
    }
  }, [key, page, enabled, tick])

  return {
    items,
    total,
    loading,
    error,
    hasMore: items.length < total,
    loadMore: () => setPage((p) => p + 1),
    reload: () => setTick((n) => n + 1),
  }
}
