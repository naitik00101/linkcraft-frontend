import type { ReactNode } from "react"
import Link from "next/link"

import { cn, initials } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/icons"

import { timeAgo } from "./format"
import { Mark } from "./mark"
import { MetaLine } from "./meta-line"
import { SkillChips } from "./skill-chips"
import { toneFor } from "./tone"

export interface JobCardProps {
  orgName: string
  orgHref?: string
  verified?: boolean
  postedAt?: string
  title: string
  href: string
  meta: string[]
  skills?: string[]
  actions?: ReactNode
  flat?: boolean
}

export function JobCard({
  orgName,
  orgHref,
  verified,
  postedAt,
  title,
  href,
  meta,
  skills,
  actions,
  flat,
}: JobCardProps) {
  const ago = postedAt ? timeAgo(postedAt, true) : ""
  const hasSkills = Boolean(skills?.length)
  return (
    <article className={cn("k-job k-linked", flat && "k-job-flat")}>
      <div className="k-job-head">
        <span className="k-who">
          <Mark text={initials(orgName)} tone={toneFor(orgName)} size="sm" />
          {orgHref ? (
            <Link href={orgHref} className="k-who-name k-raise">
              {orgName}
            </Link>
          ) : (
            <span className="k-who-name">{orgName}</span>
          )}
          {verified && (
            <Badge variant="success" className="k-verified">
              <Icon name="verified" size={13} />
              Verified
            </Badge>
          )}
        </span>
        {ago && (
          <time className="k-ago" dateTime={postedAt} suppressHydrationWarning>
            {ago}
          </time>
        )}
      </div>
      <h3 className="k-job-title">
        <Link href={href} className="k-stretch">
          {title}
        </Link>
      </h3>
      <MetaLine items={meta} />
      {(hasSkills || actions) && (
        <div className="k-job-foot">
          {skills && <SkillChips skills={skills} max={4} />}
          {actions && <div className="k-actions k-raise">{actions}</div>}
        </div>
      )}
    </article>
  )
}
