import * as React from "react"

import { cn } from "@/lib/utils"

/** Panel with an optional header row. Compound pieces mirror shadcn's Card. */
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("dp", className)} {...props} />
))
Card.displayName = "Card"

const CardHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("dph", className)} {...props} />
)
const CardTitle = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={className} {...props} />
)
const CardContent = ({
  className,
  padded,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { padded?: boolean }) => (
  <div className={cn("dpb", padded && "pad", className)} {...props} />
)

export { Card, CardContent, CardHeader, CardTitle }
