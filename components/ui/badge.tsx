import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva("bd", {
  variants: {
    variant: {
      default: "",
      success: "g",
      warning: "warn",
      destructive: "red",
      secondary: "gray",
      job: "t-job",
      project: "t-project",
      event: "t-event",
      collaboration: "t-collaboration",
    },
  },
  defaultVariants: { variant: "default" },
})

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
