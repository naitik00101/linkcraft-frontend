"use client"

import * as React from "react"

import type { ActionDef } from "@/types/dashboard"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

/** Runs the action's API call. */
export function ActionButton({
  action,
  size = "sm",
}: {
  action: ActionDef
  size?: "sm" | "default"
}) {
  const [busy, setBusy] = React.useState(false)

  const click = async () => {
    if (action.confirm && !window.confirm(action.confirm)) return
    setBusy(true)
    try {
      const message = await action.run()
      if (message) toast(message)
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button size={size} variant={action.variant} disabled={busy} onClick={click}>
      {action.label}
    </Button>
  )
}
