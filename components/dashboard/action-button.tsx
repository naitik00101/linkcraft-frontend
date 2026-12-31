"use client"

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
  const click = async () => {
    if (action.confirm && !window.confirm(action.confirm)) return
    try {
      const message = await action.run()
      if (message) toast(message)
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    }
  }

  return (
    <Button size={size} variant={action.variant} onClick={click}>
      {action.label}
    </Button>
  )
}
