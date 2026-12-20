"use client"

/**
 * Home-page featured section: filters already-loaded jobs, projects and events by type (no extra fetch).
 */

import * as React from "react"
import Link from "next/link"
import type { EventItem, Opportunity } from "@/types"
import { PillTabs } from "@/components/ui/tabs"
import { EventCard } from "@/components/event-card"
import { OpportunityCard } from "@/components/opportunity-card"

type Kind = "all" | "job" | "project" | "event"
const OPTIONS: { value: Kind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "job", label: "Jobs" },
  { value: "project", label: "Projects" },
  { value: "event", label: "Events" },
]
export function FeaturedTabs({
  opportunities,
  events,
}: {
  opportunities: Opportunity[]
  events: EventItem[]
}) {
  const [kind, setKind] = React.useState<Kind>("all")
  // "all" shows everything; otherwise only the selected kind.
  const show = (k: Kind) => kind === "all" || kind === k

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
          margin: "32px 0 16px",
        }}
      >
        <PillTabs
          aria-label="Filter featured"
          value={kind}
          options={OPTIONS}
          onValueChange={setKind}
        />
        <Link className="lnk" href="/explore">
          See all opportunities
        </Link>
      </div>
      <div className="grid2">
        {opportunities
          // Anything that is not a Job (Project, Collaboration) belongs under the "project" tab.
          .filter((o) => show(o.type === "Job" ? "job" : "project"))
          .map((o) => (
            <OpportunityCard key={o.id} opportunity={o} />
          ))}
        {show("event") &&
          events.map((e, i) => <EventCard key={e.id} event={e} index={i} />)}
      </div>
      {opportunities.length + events.length === 0 && (
        <p className="mut">Nothing is published yet. Check back soon.</p>
      )}
    </>
  )
}
