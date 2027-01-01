"use client"

import * as React from "react"
import Link from "next/link"
import type { ApplicationView, InviteView, MyProfileView, Paged, ProfileViewsResponse } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { toEventItem, toOpportunity } from "@/lib/adapters"
import { statusVariant } from "@/lib/dashboard"
import { statusLabel } from "@/lib/dashboard-live/common"
import { crewLabel, initials, shortPlace } from "@/lib/utils"
import { useApi } from "@/hooks/use-api"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Icon } from "@/components/icons"
import { JobCard, Mark, timeAgo, toneFor } from "@/components/kit"
import { useEngagement } from "@/components/engagement-provider"

import { SERVICE_LIMIT } from "./limits"
import { LoadState, Panel } from "./panel"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

type Loaded<T> = ReturnType<typeof useApi<T>>

const BASE = "/dashboard/freelancer"
const SHOWN = 3

export function ProjectsForYou({ category }: { category: string }) {
  const { isApplied } = useEngagement()
  const state = useApi(async () => {
    const matched = category
      ? (await api.listings.list({ type: "project", category })).items.slice(0, 2)
      : []
    if (matched.length === 2) return matched.map((listing) => ({ listing, match: true }))
    const seen = new Set(matched.map((l) => l.id))
    const rest = (await api.listings.list({ type: "project" })).items.filter((l) => !seen.has(l.id))
    return [
      ...matched.map((listing) => ({ listing, match: true })),
      ...rest.map((listing) => ({ listing, match: false })),
    ].slice(0, 2)
  }, [category])

  return (
    <Panel title="Projects for you" link={{ label: "Find projects", href: `${BASE}/projects` }}>
      <LoadState
        state={state}
        label="projects"
        isEmpty={(items) => !items.length}
        empty="No open projects right now. Check back soon."
      >
        {(items) => (
          <div className="fh-jobs">
            {items.map(({ listing, match }) => {
              const o = toOpportunity(listing)
              return (
                <JobCard
                  key={listing.id}
                  flat
                  orgName={listing.org.name}
                  orgHref={`/companies/${listing.org.slug}`}
                  verified={listing.org.trust === "verified"}
                  postedAt={listing.createdAt}
                  title={listing.title}
                  href={`/opportunities/${listing.id}`}
                  meta={[o.type, o.mode, shortPlace(listing), match ? `Matches your ${category}` : ""]}
                  actions={
                    <Link
                      className={buttonVariants({ size: "sm", variant: isApplied(listing.id) ? "light" : "default" })}
                      href={`/opportunities/${listing.id}`}
                    >
                      {o.status === "Closed" ? "View (closed)" : isApplied(listing.id) ? "Proposal sent" : "Send proposal"}
                    </Link>
                  }
                />
              )
            })}
          </div>
        )}
      </LoadState>
    </Panel>
  )
}

export function Proposals({ state }: { state: Loaded<Paged<ApplicationView>> }) {
  return (
    <Panel title="Proposals" link={{ label: "See all", href: `${BASE}/proposals` }}>
      <LoadState
        state={state}
        label="proposals"
        isEmpty={(page) => !page.items.length}
        empty="No proposals yet. Find a project and send your first one."
      >
        {(page) =>
          page.items.slice(0, SHOWN).map((p) => {
            const label = statusLabel(p.status, p.kind)
            return (
              <div className="fh-feed" key={p.id}>
                <span className="fh-feed-text">
                  <b>{p.target.title}</b>
                  <span className="fh-sub">
                    {p.orgName} · sent {timeAgo(p.createdAt)}
                  </span>
                </span>
                <Badge variant={statusVariant(label)}>{label}</Badge>
              </div>
            )
          })
        }
      </LoadState>
    </Panel>
  )
}

export function Invites() {
  const state = useApi(() => api.invites.received(), [])
  const marked = React.useRef(false)
  const hasUnseen = Boolean(state.data?.some((invite) => !invite.seen))

  React.useEffect(() => {
    if (!hasUnseen || marked.current) return
    marked.current = true
    api.invites.markAllSeen().catch(() => {
      marked.current = false
    })
  }, [hasUnseen])

  return (
    <Panel title="Invites" aside={state.data?.length ? String(state.data.length) : undefined}>
      <LoadState
        state={state}
        label="invites"
        isEmpty={(items) => !items.length}
        empty="No invites yet. Companies can invite you to apply from Find talent."
      >
        {(items) => items.map((invite) => <InviteRow key={invite.id} invite={invite} />)}
      </LoadState>
    </Panel>
  )
}

function InviteRow({ invite }: { invite: InviteView }) {
  return (
    <div className="fh-feed">
      <Mark text={initials(invite.org.name)} tone={toneFor(invite.org.name)} size="sm" />
      <span className="fh-feed-text">
        <Link className="fh-link" href={`/opportunities/${invite.listing.id}`}>
          {invite.listing.title}
        </Link>
        <span className="fh-sub">
          <Link href={`/companies/${invite.org.slug}`}>{invite.org.name}</Link> ·{" "}
          {timeAgo(invite.createdAt)}
        </span>
      </span>
      {invite.listing.status !== "open" ? (
        <Badge variant="destructive">Closed</Badge>
      ) : (
        !invite.seen && <Badge variant="success">New</Badge>
      )}
    </div>
  )
}

export function CompaniesViewed({ state }: { state: Loaded<ProfileViewsResponse> }) {
  return (
    <Panel title="Companies viewed you" aside="This week">
      <LoadState
        state={state}
        label="profile views"
        isEmpty={(views) => !views.items.length}
        empty="No companies viewed your profile this week."
      >
        {(views) =>
          views.items.map(({ org, lastViewedAt }) => (
            <div className="fh-feed" key={org.slug}>
              <Mark text={initials(org.name)} tone={toneFor(org.name)} size="sm" />
              <span className="fh-feed-text">
                <Link className="fh-link" href={`/companies/${org.slug}`}>
                  {org.name}
                </Link>
                {org.trust === "verified" && <span className="fh-sub">Verified company</span>}
              </span>
              <time className="fh-ago" dateTime={lastViewedAt}>
                {timeAgo(lastViewedAt, true)}
              </time>
            </div>
          ))
        }
      </LoadState>
    </Panel>
  )
}

export function Services({ services }: { services: MyProfileView["services"] }) {
  return (
    <Panel title="Services" aside={`${services.length} of ${SERVICE_LIMIT}`}>
      {services.length ? (
        services.map((service, i) => (
          <div className="fh-feed" key={`${i}-${service.title}`}>
            <span className="fh-tile" aria-hidden="true">
              <Icon name="layers" size={16} />
            </span>
            <span className="fh-feed-text">
              <b>{service.title}</b>
              <span className="fh-sub">{[service.price, service.time].filter(Boolean).join(" · ")}</span>
            </span>
            <Link
              className={buttonVariants({ variant: "ghost", size: "sm" })}
              href={`${BASE}/services`}
              aria-label={`Edit ${service.title}`}
            >
              Edit
            </Link>
          </div>
        ))
      ) : (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="layers" />
          <EmptyPlaceholder.Description>No services yet.</EmptyPlaceholder.Description>
          <Link className="btn sm l" href={`${BASE}/services`}>
            Add a service
          </Link>
        </EmptyPlaceholder>
      )}
    </Panel>
  )
}

export function Events() {
  const state = useApi(async () => {
    const page = await api.events.list({ staff: "true" })
    return page.items.map(toEventItem).filter((ev) => ev.left > 0).slice(0, SHOWN)
  }, [])

  return (
    <Panel title="Paid event work" link={{ label: "All roles", href: "/events?tab=staff" }}>
      <LoadState
        state={state}
        label="events"
        isEmpty={(items) => !items.length}
        empty="No open paid roles right now."
      >
        {(items) =>
          items.map((ev) => (
            <div className="fh-feed" key={ev.id}>
              <span className="fh-date">
                {ev.dow.toUpperCase()}
                <b>{ev.day}</b>
              </span>
              <span className="fh-feed-text">
                <Link className="fh-link" href={`/events/${ev.slug}`}>
                  {ev.title}
                </Link>
                <span className="fh-sub">
                  {ev.staff.filter((r) => r.n > 0).map((r) => r.role).join(", ")} · {ev.mode === "Remote" ? "Remote" : ev.city}
                </span>
              </span>
              <Badge>{crewLabel(ev)}</Badge>
            </div>
          ))
        }
      </LoadState>
    </Panel>
  )
}
