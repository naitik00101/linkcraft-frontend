"use client"

import type { Opportunity } from "@/types"
import { Button } from "@/components/ui/button"
import { ApplyButton } from "@/components/apply-button"
import { useEngagement } from "@/components/engagement-provider"
import { SaveButton } from "@/components/save-button"
import { JobCard } from "@/components/kit"

const ACTION = {
  Job: { label: "Apply", gate: "Log in to apply" },
  Project: {
    label: "Send proposal",
    gate: "Log in to send a proposal",
  },
  Collaboration: {
    label: "Express interest",
    gate: "Log in to express interest",
  },
} as const

export function OpportunityCard({
  opportunity: o,
}: {
  opportunity: Opportunity
}) {
  const applied = useEngagement().isApplied(o.id)
  const action = ACTION[o.type]

  return (
    <JobCard
      orgName={o.org}
      orgHref={`/companies/${o.orgSlug}`}
      title={o.title}
      href={`/opportunities/${o.id}`}
      meta={[
        o.type,
        o.loc,
        o.mode.toLowerCase() !== o.loc.toLowerCase() ? o.mode : "",
        o.cat,
        o.pay,
        applied ? "Already applied" : o.status === "Open" ? "" : o.status,
      ]}
      actions={
        <>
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
        </>
      }
    />
  )
}
