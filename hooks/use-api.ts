"use client"

/**
 * Loads one value on mount and whenever deps change; exposes loading/error/reload. Stale responses are ignored.
 */

import * as React from "react"

import { errorMessage } from "@/lib/api/client"

interface ApiState<T> {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

/** Runs `load` on mount and whenever `deps` change. Stale responses are ignored. */
export function useApi<T>(
  load: () => Promise<T>,
  deps: React.DependencyList
): ApiState<T> {
  const [data, setData] = React.useState<T | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [tick, setTick] = React.useState(0)
  const reload = React.useCallback(() => setTick((n) => n + 1), [])

  React.useEffect(() => {
    let current = true
    setLoading(true)
    load()
      .then((result) => {
        if (!current) return
        setData(result)
        setError(null)
      })
      .catch((e: unknown) => current && setError(errorMessage(e)))
      .finally(() => current && setLoading(false))
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  return { data, error, loading, reload }
}
