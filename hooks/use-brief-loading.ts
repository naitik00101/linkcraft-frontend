"use client"

import * as React from "react"

/** Shows a skeleton for a moment when a tab changes, like a real fetch would. */
export function useBriefLoading(ms = 260) {
  const [loading, setLoading] = React.useState(false)
  const start = React.useCallback(() => {
    setLoading(true)
    setTimeout(() => setLoading(false), ms)
  }, [ms])
  return [loading, start] as const
}
