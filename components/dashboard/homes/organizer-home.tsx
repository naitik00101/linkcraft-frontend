"use client"

import Link from "next/link"
import type {
  ApplicationView,
  AuthUser,
  EventView,
  OrgView,
  Paged,
  RegistrationView,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { fmtDate, registrationStatusLabel } from "@/lib/dashboard-live/common"
import { initials } from "@/lib/utils"
import { useApi } from "@/hooks/use-api"
import { Icons } from "@/components/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { IdentityCard, roleTone, timeAgo } from "@/components/kit"
import { ActionButton } from "@/components/dashboard/action-button"
import { StatusBadge } from "@/components/dashboard/row-list"

import { CrewCard } from "./organizer/crew-card"
import { SeatsCard } from "./organizer/seats-card"

export interface OrganizerHomeProps {
  user: AuthUser
}

interface HomeData {
  org: OrgView | null
  events: EventView[]
  upcoming: EventView[]
  apps: Paged<ApplicationView> | null
  regs: Map<string, RegistrationView[]>
}

const LATEST = 5

const load = async (): Promise<HomeData> => {
  const org = await api.orgs.mine("organizer")
  if (!org)
    return { org, events: [], upcoming: [], apps: null, regs: new Map() }
  const [events, apps] = await Promise.all([
    api.events.mine(),
    api.applications.received({ kind: "staff", status: "applied" }),
  ])
  const now = Date.now()
  const upcoming = events
    .filter((e) => e.status !== "cancelled" && Date.parse(e.startsAt) >= now)
    .reverse()
  const open = upcoming.filter((e) => e.status === "published").slice(0, 10)
  const lists = await Promise.all(open.map((e) => api.events.registrations(e.id)))
  return {
    org,
    events,
    upcoming,
    apps,
    regs: new Map(open.map((e, i) => [e.id, lists[i]])),
  }
}

const eventStatus = (e: EventView): string => {
  if (e.status === "cancelled") return "Cancelled"
  if (e.status === "draft") return "Draft"
  return Date.parse(e.startsAt) < Date.now() ? "Ended" : "Published"
}

function TrustBadge({ org, onDone }: { org: OrgView; onDone: () => void }) {
  if (org.trust === "verified")
    return (
      <Badge variant="success" className="k-verified">
        <Icons.verified size={13} />
        Verified
      </Badge>
    )
  if (org.trust === "pending")
    return <Badge variant="warning">Verified badge in review</Badge>
  return (
    <ActionButton
      action={{
        label: "Get verified",
        variant: "light",
        run: async () => {
          await api.orgs.requestVerification("organizer")
          onDone()
          return "Verification requested"
        },
      }}
    />
  )
}

export function OrganizerHome({ user }: OrganizerHomeProps) {
  const { data, error, loading, reload } = useApi(load, [user.id])

  if (loading && !data) return <p className="mut">Loading…</p>
  if (error && !data)
    return (
      <div className="dnote warn" role="alert">
        {error}{" "}
        <Button size="sm" onClick={reload}>
          Try again
        </Button>
      </div>
    )
  if (!data) return null

  const { org, events, upcoming, apps, regs } = data
  if (!org)
    return (
      <section className="dp oh-first" aria-labelledby="oh-first-title">
        <div className="dpb">
          <h3 id="oh-first-title">Create your organizer page</h3>
          <p className="mut">
            Add your organizer name, city and about. Events and crew roles are
            listed under it.
          </p>
          <Link
            className={buttonVariants()}
            href="/dashboard/organizer/profile"
          >
            <Icons.plus size={16} />
            Create organizer page
          </Link>
        </div>
      </section>
    )

  const byId = new Map(events.map((e) => [e.id, e]))
  const waiting = new Map<string, number>()
  for (const [id, list] of regs)
    waiting.set(id, list.filter((r) => r.status === "waitlist").length)
  const next = upcoming.find((e) => e.status === "published") ?? null
  const published = upcoming.filter((e) => e.status === "published")
  const drafts = upcoming.length - published.length
  const registered = published.reduce((n, e) => n + e.registeredCount, 0)
  const seats = published.reduce((n, e) => n + e.capacity, 0)
  const totalWaiting = [...waiting.values()].reduce((n, w) => n + w, 0)
  const crewSlots = upcoming.reduce(
    (n, e) => n + e.staffRoles.reduce((m, r) => m + r.slots, 0),
    0
  )
  const crewFilled = upcoming.reduce(
    (n, e) => n + e.staffRoles.reduce((m, r) => m + r.filled, 0),
    0
  )
  const applicants = apps?.items ?? []
  const latest = [...regs]
    .flatMap(([id, list]) =>
      list.map((r) => ({ ...r, event: byId.get(id)?.title ?? "" }))
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, LATEST)

  return (
    <div className="oh">
      <IdentityCard
        initials={initials(org.name)}
        tone={roleTone("organizer")}
        title={org.name}
        badge={<TrustBadge org={org} onDone={reload} />}
        lede={org.about}
        meta={[
          "Organizer",
          org.parent ? `Part of ${org.parent.name}` : "No company needed",
          `Owner: ${user.name}`,
        ]}
        actions={
          <>
            <Link
              className={buttonVariants({ variant: "light" })}
              href={`/organizers/${org.slug}`}
            >
              <Icons.eye size={16} />
              Organizer page
            </Link>
            <Link className={buttonVariants()} href="/dashboard/organizer/create">
              <Icons.plus size={16} />
              Create event
            </Link>
          </>
        }
        stats={[
          {
            value: String(upcoming.length),
            label: `Upcoming · ${published.length} published, ${drafts} draft`,
          },
          {
            value: String(registered),
            hint: `/${seats}`,
            label: "Registered for upcoming events",
          },
          {
            value: String(totalWaiting),
            label: next
              ? `On the waitlist for ${next.title}`
              : "On the waitlist",
          },
          {
            value: String(crewFilled),
            hint: `/${crewSlots}`,
            label: `Crew filled · ${apps?.total ?? 0} new applicants`,
          },
        ]}
      />

      <div className="oh-grid">
        <section className="dp" aria-labelledby="oh-events-title">
          <div className="dph">
            <h3 id="oh-events-title">Events</h3>
            <span className="mut oh-sub">Draft, published or cancelled</span>
          </div>
          {events.length === 0 ? (
            <p className="dpb mut">
              No events yet.{" "}
              <Link href="/dashboard/organizer/create">Create your first event</Link>
              .
            </p>
          ) : (
            <div className="tw">
              <table className="dt">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Seats</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => {
                    const status = eventStatus(e)
                    const wait = waiting.get(e.id)
                    return (
                      <tr key={e.id}>
                        <td>
                          <b>{e.title}</b>
                          <small>
                            {e.mode === "remote"
                              ? "Remote"
                              : ["On-site", e.venue || e.city]
                                  .filter(Boolean)
                                  .join(" · ")}
                          </small>
                        </td>
                        <td>{fmtDate(e.startsAt)}</td>
                        <td>
                          {e.status === "cancelled"
                            ? "–"
                            : `${Math.min(e.registeredCount, e.capacity)}/${e.capacity}`}
                          {wait ? <small>{wait} waitlisted</small> : null}
                        </td>
                        <td>
                          <StatusBadge status={status} />
                        </td>
                        <td>
                          <Link
                            className="lnk"
                            href="/dashboard/organizer/manage"
                          >
                            {e.status === "draft"
                              ? "Publish"
                              : status === "Published"
                                ? "Manage"
                                : "View"}
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <SeatsCard
          key={next?.id ?? "none"}
          event={next}
          waiting={next ? (waiting.get(next.id) ?? 0) : 0}
          onSaved={reload}
        />
      </div>

      <div className="oh-grid oh-grid-even">
        <CrewCard
          events={upcoming}
          applicants={applicants.slice(0, LATEST)}
          onChanged={reload}
        />

        <section className="dp" aria-labelledby="oh-regs-title">
          <div className="dph">
            <h3 id="oh-regs-title">Latest registrations</h3>
            <Link className="lnk" href="/dashboard/organizer/registrations">
              Participants
            </Link>
          </div>
          {latest.length === 0 ? (
            <p className="dpb mut">
              No registrations yet for your upcoming events.
            </p>
          ) : (
            <div className="oh-list">
              {latest.map((r) => (
                <div className="m" key={r.id}>
                  <Avatar name={r.name || r.email} />
                  <div className="mi">
                    <b>{r.name || r.email}</b>
                    <small>
                      {r.event} · {timeAgo(r.createdAt)}
                    </small>
                  </div>
                  <StatusBadge status={registrationStatusLabel(r.status)} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
