"use client"

import Link from "next/link"

import type { Opportunity } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ApplyButton } from "@/components/apply-button"
import { useEngagement } from "@/components/engagement-provider"
import { SaveButton } from "@/components/save-button"
import { Icon, Icons } from "@/components/icons"

// Per listing type: primary action wording, sign-in prompt, badge colour and the icon in the left tile.
const ACTION = {
  Job: { label: "Apply", gate: "Log in to apply", badge: "job", icon: "briefcase" },
  Project: {
    label: "Send proposal",
    gate: "Log in to send a proposal",
    badge: "project",
    icon: "layers",
  },
  Collaboration: {
    label: "Express interest",
    gate: "Log in to express interest",
    badge: "collaboration",
    icon: "users",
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
      {/* Handoff row card: type-coloured icon tile → title + org → meta facts → action. */}
      <span className={`tile t-${action.badge}`} aria-hidden="true">
        <Icon name={action.icon} size={22} />
      </span>
      <div className="inf">
        <div className="lhd">
          <h3>
            <Link href={`/opportunities/${o.id}`}>{o.title}</Link>
          </h3>
          <Badge variant={action.badge}>{o.type}</Badge>
          <StatusBadge status={o.status} applied={applied} />
        </div>
        <p className="org">
          <Link href={`/companies/${o.orgSlug}`}>{o.org}</Link>
        </p>
        <div className="meta">
          <span>
            <Icons.pin size={14} />
            {o.loc}
          </span>
          {o.mode.toLowerCase() !== o.loc.toLowerCase() && (
            <span>
              <Icons.clock size={14} />
              {o.mode}
            </span>
          )}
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
