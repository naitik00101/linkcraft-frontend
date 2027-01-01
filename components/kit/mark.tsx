import { cn } from "@/lib/utils"

import type { Tone } from "./tone"

export interface MarkProps {
  text: string
  tone: Tone
  size?: "sm" | "md" | "xl"
  square?: boolean
}

export function Mark({ text, tone, size = "md", square }: MarkProps) {
  return (
    <span
      className={cn(
        "k-mark",
        `k-mark-${size}`,
        `k-solid-${tone}`,
        square && "k-mark-sq"
      )}
      aria-hidden="true"
    >
      {text}
    </span>
  )
}
