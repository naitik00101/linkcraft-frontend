"use client"

import Link from "next/link"

import type { Opportunity } from "@/types"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ApplyButton } from "@/components/apply-button"
import { useEngagement } from "@/components/engagement-provider"
import { SaveButton } from "@/components/save-button"
import { Icons } from "@/components/icons"

const ACTION = {
  Job: { label: "Apply", gate: "Log in to apply", badge: "job" },
  Project: {
    label: "Send proposal",
    gate: "Log in to send a proposal",
    badge: "project",
  },
  Collaboration: {
    label: "Express interest",
    gate: "Log in to express interest",
    badge: "collaboration",
  },
} as const

function StatusBadge({
  status,
  applied,
}: {
  status: Opportunity["status"]
  applied: boolean
}) {
  if (applied) return <Badge variant="success">Already applied</Badge>
  if (status === "Closing soon")
    return <Badge variant="warning">Closing soon</Badge>
  if (status === "Closed") return <Badge variant="destructive">Closed</Badge>
  return null
}

export function OpportunityCard({
  opportunity: o,
}: {
  opportunity: Opportunity
}) {
  const applied = useEngagement().isApplied(o.id)
  const action = ACTION[o.type]

  return (
    <article className={"oc" + (o.status === "Closed" ? " closed" : "")}>
      <Avatar name={o.org} />
      <div className="inf">
        <div className="lhd">
          <h3>
            <Link href={`/opportunities/${o.id}`}>{o.title}</Link>
          </h3>
          <Badge variant={action.badge}>{o.type}</Badge>
          <Badge variant="secondary">{o.mode}</Badge>
          <StatusBadge status={o.status} applied={applied} />
        </div>
        <div className="meta">
          <span>
            <Link href={`/companies/${o.orgSlug}`}>{o.org}</Link>
          </span>
          <span>
            <Icons.pin size={14} />
            {o.loc}
          </span>
          <span>
            <Icons.briefcase size={14} />
            {o.cat}
          </span>
        </div>
      </div>
      <div className="ft2">
        <span className="pay">{o.pay}</span>
        <div className="ab">
          <SaveButton type="listing" id={o.id} label={o.title} className="iconbtn" />
          {o.status === "Closed" ? (
            <Button size="sm" disabled>
              Closed
            </Button>
          ) : (
            <ApplyButton
              target={{ listingId: o.id }}
              label={action.label}
              gateMessage={action.gate}
              title={`${action.label}: ${o.title}`}
            />
          )}
        </div>
      </div>
    </article>
  )
}
