"use client"

import * as React from "react"

import type { ActionDef } from "@/types/dashboard"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { actionToast } from "@/lib/dashboard"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

/** Runs the action's API call, or shows a toast when the action has none. */
export function ActionButton({
  action,
  size = "sm",
}: {
  action: ActionDef
  size?: "sm" | "default"
}) {
  const [busy, setBusy] = React.useState(false)

  // Actions without `run` are demo-only and just show their toast; real ones call the API and surface server errors as toasts.
  const click = async () => {
    if (!action.run) return toast(actionToast(action.label, action.toast))
    if (action.confirm && !window.confirm(action.confirm)) return
    setBusy(true)
    // console.debug("[action] run", action.label)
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
