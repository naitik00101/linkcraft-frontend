"use client"

/**
 * Home-page "Featured Opportunities" section.
 *
 * Renders the heading row from the handoff (title · All/Jobs/Projects/Events pills · View All)
 * and up to four compact cards. Filtering happens on data the server already loaded, so
 * switching tabs never triggers another request.
 *
 * Flow: page.tsx (server) → opportunities + events props → tab state → pick up to 4 items
 *       → normalise both kinds into one FeaturedItem shape → <FeaturedCard />.
 */

import * as React from "react"
import Link from "next/link"

import type { EventItem, Opportunity } from "@/types"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { PillTabs } from "@/components/ui/tabs"
import { Icon, Icons, type IconName } from "@/components/icons"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

type Kind = "all" | "job" | "project" | "event"

const OPTIONS: { value: Kind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "job", label: "Jobs" },
  { value: "project", label: "Projects" },
  { value: "event", label: "Events" },
]

/** How many cards fit the single desktop row in the handoff. */
const LIMIT = 4

/** One card's worth of display data, shared by opportunities and events. */
interface FeaturedItem {
  key: string
  badge: { label: string; variant: NonNullable<BadgeProps["variant"]>; icon: IconName }
  title: string
  href: string
  org: string
  meta: { icon: IconName; text: string }[]
}

const TYPE_BADGE = {
  Job: { variant: "job", icon: "briefcase" },
  Project: { variant: "project", icon: "layers" },
  Collaboration: { variant: "collaboration", icon: "users" },
} as const

/** Maps an opportunity to a compact card: location first, then pay if disclosed, else work mode. */
function fromOpportunity(o: Opportunity): FeaturedItem {
  const disclosed = o.pay !== "Not disclosed"
  return {
    key: `o-${o.id}`,
    badge: { label: o.type, ...TYPE_BADGE[o.type] },
    title: o.title,
    href: `/opportunities/${o.id}`,
    org: o.org,
    meta: [
      { icon: "pin", text: o.loc },
      disclosed ? { icon: "wallet", text: o.pay } : { icon: "clock", text: o.mode },
    ],
  }
}

/** Maps an event to a compact card: city, date and (when hiring) a staffing hint. */
function fromEvent(e: EventItem): FeaturedItem {
  const meta: FeaturedItem["meta"] = [
    { icon: "pin", text: e.city },
    { icon: "calendar", text: `${e.day} ${e.mon}` },
  ]
  if (e.status === "Hiring") meta.push({ icon: "users", text: "Staff required" })
  return {
    key: `e-${e.id}`,
    badge: { label: "Event", variant: "event", icon: "calendar" },
    title: e.title,
    href: `/events/${e.slug}`,
    org: e.org,
    meta,
  }
}

/**
 * Chooses which items to show for a tab.
 * "All" tries to show one of each kind (Job, Project, Event, Collaboration) like the handoff,
 * then fills any remaining slots in published order.
 */
function pick(kind: Kind, opportunities: Opportunity[], events: EventItem[]): FeaturedItem[] {
  const jobs = opportunities.filter((o) => o.type === "Job")
  // Collaborations sit under "Projects", matching the previous filter behaviour.
  const projects = opportunities.filter((o) => o.type !== "Job")

  if (kind === "job") return jobs.slice(0, LIMIT).map(fromOpportunity)
  if (kind === "project") return projects.slice(0, LIMIT).map(fromOpportunity)
  if (kind === "event") return events.slice(0, LIMIT).map(fromEvent)

  const firstOf = (type: Opportunity["type"]) => opportunities.find((o) => o.type === type)
  const spread = [
    firstOf("Job") && fromOpportunity(firstOf("Job")!),
    firstOf("Project") && fromOpportunity(firstOf("Project")!),
    events[0] && fromEvent(events[0]),
    firstOf("Collaboration") && fromOpportunity(firstOf("Collaboration")!),
  ].filter((x): x is FeaturedItem => Boolean(x))

  const rest = [...opportunities.map(fromOpportunity), ...events.map(fromEvent)]
  const seen = new Set(spread.map((i) => i.key))
  for (const item of rest) {
    if (spread.length >= LIMIT) break
    if (!seen.has(item.key)) spread.push(item)
  }
  return spread
}

/** Compact card: type badge, title (whole card clickable), organisation and two meta facts. */
function FeaturedCard({ item }: { item: FeaturedItem }) {
  return (
    <article className="feat-card">
      <Badge variant={item.badge.variant}>
        <Icon name={item.badge.icon} size={12} />
        {item.badge.label}
      </Badge>
      <h3>
        <Link href={item.href}>{item.title}</Link>
      </h3>
      <p className="org">{item.org}</p>
      <div className="feat-meta">
        {item.meta.map((m) => (
          <span key={m.text}>
            <Icon name={m.icon} size={14} />
            {m.text}
          </span>
        ))}
      </div>
    </article>
  )
}

export function FeaturedTabs({
  opportunities,
  events,
}: {
  opportunities: Opportunity[]
  events: EventItem[]
}) {
  const [kind, setKind] = React.useState<Kind>("all")
  const items = pick(kind, opportunities, events)

  return (
    <>
      <div className="row-head">
        <div className="grow">
          <h2>Featured Opportunities</h2>
          <PillTabs
            aria-label="Filter featured"
            value={kind}
            options={OPTIONS}
            onValueChange={setKind}
          />
        </div>
        <Link className="lnk" href="/explore">
          View All <Icons.arrow size={15} />
        </Link>
      </div>
      {items.length > 0 ? (
        <div className="feat-grid">
          {items.map((item) => (
            <FeaturedCard key={item.key} item={item} />
          ))}
        </div>
      ) : (
        <EmptyPlaceholder>
          <EmptyPlaceholder.Icon name="layers" />
          <EmptyPlaceholder.Title>Nothing is published yet</EmptyPlaceholder.Title>
          <EmptyPlaceholder.Description>Check back soon.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      )}
    </>
  )
}
