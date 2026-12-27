import { useId } from "react"
import Link from "next/link"
import type { EventView, OrgView } from "@linkcraft/contracts"

import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/icons"

import type { Attending } from "./load"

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
        <p className="ch-empty">Run meetups and workshops as part of {company.name}.</p>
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
              {nextEvent.registeredCount} of {nextEvent.capacity} registered
            </span>
            <progress
              className="ch-progress"
              value={nextEvent.registeredCount}
              max={Math.max(nextEvent.capacity, 1)}
              aria-label={`${nextEvent.registeredCount} of ${nextEvent.capacity} registered`}
            />
          </span>
          <Badge variant={nextEvent.status === "published" ? "success" : "secondary"}>
            {nextEvent.status === "published" ? "Published" : "Draft"}
          </Badge>
        </div>
      ) : (
        <p className="ch-empty">No upcoming events yet.</p>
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

export function AttendingCard({ attending }: { attending: Attending[] }) {
  const titleId = useId()
  return (
    <section className="ch-card" aria-labelledby={titleId}>
      <div className="ch-head">
        <h2 className="ch-title" id={titleId}>
          Events you are attending
        </h2>
        <Link className="ch-link" href="/events">
          Find events
        </Link>
      </div>
      {attending.length ? (
        <ul className="ch-feed">
          {attending.map((r) => (
            <li key={r.id}>
              <Link className="ch-item ch-item-link" href={`/events/${r.event.slug}`}>
                <DateBadge iso={r.event.startsAt} />
                <span className="ch-grow">
                  <b className="ch-strong">{r.event.title}</b>
                  <span className="ch-sub">
                    by {r.event.org.name} · {r.status === "waitlist" ? "on the waitlist" : "you registered"}
                  </span>
                </span>
                <Badge variant={r.status === "waitlist" ? "warning" : "default"}>
                  <Icon name="ticket" size={13} />
                  {r.status === "waitlist" ? "Waitlist" : "Ticket"}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ch-empty">You are not registered for any upcoming events.</p>
      )}
    </section>
  )
}
