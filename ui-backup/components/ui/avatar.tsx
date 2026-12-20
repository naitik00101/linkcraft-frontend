import * as React from "react"

import { cn, initials } from "@/lib/utils"

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string
}

/** Initials avatar. Photo upload comes with real profiles. */
function Avatar({ name, className, ...props }: AvatarProps) {
  return (
    <span className={cn("ava", className)} {...props}>
      {initials(name)}
    </span>
  )
}

export { Avatar }
