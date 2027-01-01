import type { ReactNode } from "react"
import Link from "next/link"

import { cn, initials as initialsOf } from "@/lib/utils"

import { Mark } from "./mark"
import { MetaLine } from "./meta-line"
import { SkillChips } from "./skill-chips"
import { toneFor } from "./tone"
import { WorkStrip, type WorkItem } from "./work-strip"

export interface PersonCardProps {
  name: string
  headline: string
  meta?: string[]
  initials?: string
  skills?: string[]
  work?: WorkItem[]
  href?: string
  badge?: ReactNode
  actions?: ReactNode
  selected?: boolean
  available?: boolean
  children?: ReactNode
}

export function PersonCard({
  name,
  headline,
  meta,
  initials,
  skills,
  work,
  href,
  badge,
  actions,
  selected,
  available,
  children,
}: PersonCardProps) {
  return (
    <article
      className={cn("k-person", href && "k-linked", selected && "k-person-on")}
    >
      <div className="k-person-body">
        <div className="k-person-head">
          <span className="k-mark-wrap">
            <Mark text={initials || initialsOf(name)} tone={toneFor(name)} />
            {available && <span className="k-live" />}
          </span>
          <div className="k-person-text">
            <h3 className="k-person-name">
              {href ? (
                <Link
                  href={href}
                  className="k-stretch"
                  aria-current={selected ? "true" : undefined}
                >
                  {name}
                </Link>
              ) : (
                name
              )}
            </h3>
            <p className="k-person-headline">{headline}</p>
            {meta && <MetaLine items={meta} />}
          </div>
          {badge && <span className="k-person-badge k-raise">{badge}</span>}
        </div>
        {skills && <SkillChips skills={skills} max={3} />}
        {children && <div className="k-raise">{children}</div>}
        {actions && <div className="k-actions k-raise">{actions}</div>}
      </div>
      {work && <WorkStrip items={work} max={3} />}
    </article>
  )
}
