"use client"

import { useToastMessage } from "@/hooks/use-toast"

export function Toaster() {
  const message = useToastMessage()
  return (
    <div
      className={"toast" + (message ? " on" : "")}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  )
}
