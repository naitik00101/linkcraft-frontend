import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Mark } from "./mark"
import { MetaLine } from "./meta-line"
import { StatStrip, type StatItem } from "./stat-strip"
import type { Tone } from "./tone"

export interface IdentityCardProps {
  initials: string
  tone?: Tone
  title: string
  badge?: ReactNode
  lede?: string
  meta?: string[]
  actions?: ReactNode
  stats?: StatItem[]
  kind?: "org" | "person"
  available?: boolean
  children?: ReactNode
}

export function IdentityCard({
  initials,
  tone = "navy",
  title,
  badge,
  lede,
  meta,
  actions,
  stats,
  kind = "org",
  available,
  children,
}: IdentityCardProps) {
  const titleId = useId()
  const person = kind === "person"
  return (
    <section
      className={cn("k-id", person && "k-id-person")}
      aria-labelledby={titleId}
    >
      <div className="k-id-top">
        <span className="k-mark-wrap">
          <Mark text={initials} tone={tone} size="xl" square={!person} />
          {available && <span className="k-live" />}
        </span>
        <div className="k-id-body">
          <div className="k-id-titlerow">
            <h1 id={titleId} className="k-id-title">
              {title}
            </h1>
            {badge}
          </div>
          {lede && <p className="k-id-lede">{lede}</p>}
          {meta && <MetaLine items={meta} />}
        </div>
        {actions && <div className="k-actions">{actions}</div>}
      </div>
      {stats && <StatStrip items={stats} inline={person} />}
      {children}
    </section>
  )
}
