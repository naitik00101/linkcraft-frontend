import { useId } from "react"
import Link from "next/link"
import type { EventView, OrgView } from "@linkcraft/contracts"

import { crewCounts } from "@/lib/adapters"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/icons"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

function DateBadge({ iso }: { iso: string }) {
  const date = new Date(iso)
  return (
    <span className="ch-date" aria-hidden="true" suppressHydrationWarning>
      {date.toLocaleDateString("en-IN", { weekday: "short" }).toUpperCase()}
      <b>{date.getDate()}</b>
    </span>
  )
}

export interface EventsOrgCardProps {
  company: OrgView
  eventsOrg: OrgView | null
  nextEvent: EventView | null
}

export function EventsOrgCard({ company, eventsOrg, nextEvent }: EventsOrgCardProps) {
  const titleId = useId()
  const hired = nextEvent ? crewCounts(nextEvent).hired : 0

  if (!eventsOrg) {
    return (
      <section className="ch-card" aria-labelledby={titleId}>
        <div className="ch-head">
          <span className="k-tile k-tile-sm k-soft-orange" aria-hidden="true">
            <Icon name="ticket" size={16} />
          </span>
          <h2 className="ch-title ch-grow" id={titleId}>
            Host events
          </h2>
        </div>
        <p className="ch-empty">Run events as part of {company.name} and hire paid crew for them.</p>
        <div className="ch-row">
          <Link className="btn l sm" href="/dashboard/company/settings?tab=company-events">
            Set up events
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="ch-card ch-card-warm" aria-labelledby={titleId}>
      <div className="ch-head">
        <span className="k-tile k-tile-sm k-soft-orange" aria-hidden="true">
          <Icon name="ticket" size={16} />
        </span>
        <span className="ch-grow">
          <h2 className="ch-title" id={titleId}>
            {eventsOrg.name}
          </h2>
          <span className="ch-sub">Events organization inside {company.name}</span>
        </span>
        <Link className="ch-link" href="/dashboard/company/manage">
          Open
        </Link>
      </div>
      {nextEvent ? (
        <div className="ch-item">
          <DateBadge iso={nextEvent.startsAt} />
          <span className="ch-grow">
            <b className="ch-strong">{nextEvent.title}</b>
            <span className="ch-sub">
              {hired} of {nextEvent.capacity} crew hired
            </span>
            <progress
              className="ch-progress"
              value={hired}
              max={Math.max(nextEvent.capacity, 1)}
              aria-label={`${hired} of ${nextEvent.capacity} crew hired`}
            />
          </span>
          <Badge variant={nextEvent.status === "published" ? "success" : "secondary"}>
            {nextEvent.status === "published" ? "Published" : "Draft"}
          </Badge>
        </div>
      ) : (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="calendar" />
          <EmptyPlaceholder.Description>No upcoming events yet.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      )}
      <div className="ch-row">
        <Link className="btn sm" href="/dashboard/company/manage">
          Manage event
        </Link>
        <Link className="btn g sm" href="/dashboard/company/create">
          <Icon name="plus" size={14} />
          New event
        </Link>
      </div>
    </section>
  )
}
