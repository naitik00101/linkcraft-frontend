import * as React from "react"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/icons"

/** Compound empty state: <EmptyPlaceholder><EmptyPlaceholder.Icon .../>…</EmptyPlaceholder> */
export function EmptyPlaceholder({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("empty", className)} {...props}>
      {children}
    </div>
  )
}

EmptyPlaceholder.Icon = function EmptyPlaceholderIcon({
  name,
}: {
  name: IconName
}) {
  return <Icon name={name} size={32} />
}

EmptyPlaceholder.Title = function EmptyPlaceholderTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={className} {...props} />
}

EmptyPlaceholder.Description = function EmptyPlaceholderDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={className} {...props} />
}
