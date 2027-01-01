"use client"

import * as React from "react"

import { errorMessage, isReportedGlobally } from "@/lib/api/client"

export function useSave() {
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const run = React.useCallback(async (work: () => Promise<void>) => {
    setError(null)
    setSaving(true)
    try {
      await work()
    } catch (err) {
      if (!isReportedGlobally(err)) setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }, [])

  return { saving, error, setError, run }
}
