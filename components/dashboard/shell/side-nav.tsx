import Link from "next/link"

import type { DashboardNavItem } from "@/types/dashboard"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icons"

interface NavSectionProps {
  label: string
  heading?: boolean
  items: DashboardNavItem[]
  active: string
  hrefOf: (item: DashboardNavItem) => string
  counts: Map<string, number>
  className?: string
}

export function NavSection({
  label,
  heading = false,
  items,
  active,
  hrefOf,
  counts,
  className,
}: NavSectionProps) {
  if (!items.length) return null
  return (
    <>
      {heading && <div className="sh-sec">{label}</div>}
      <nav className={cn("sh-nav", className)} aria-label={label}>
        {items.map((n) => {
          const href = hrefOf(n)
          const on = !n.href && n.view === active
          const count = counts.get(href)
          return (
            <Link
              key={n.view}
              href={href}
              className={cn("sh-na", on && "on")}
              aria-current={on ? "page" : undefined}
            >
              <Icon name={n.icon} size={17} />
              {n.title}
              {count ? <span className="sh-cnt">{count}</span> : null}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
