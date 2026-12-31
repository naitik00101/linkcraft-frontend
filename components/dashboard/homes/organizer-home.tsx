"use client"

import Link from "next/link"
import type {
  ApplicationView,
  AuthUser,
  EventView,
  OrgView,
  Paged,
} from "@linkcraft/contracts"

import { crewCounts } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { fmtDate } from "@/lib/dashboard-live/common"
import { initials, shortPlace } from "@/lib/utils"
import { useApi } from "@/hooks/use-api"
import { Icons } from "@/components/icons"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { IdentityCard, roleTone } from "@/components/kit"
import { ActionButton } from "@/components/dashboard/action-button"
import { StatusBadge } from "@/components/dashboard/row-list"

import { CrewCard } from "./organizer/crew-card"
import { NextEventCard } from "./organizer/next-event-card"

export interface OrganizerHomeProps {
  user: AuthUser
}

interface HomeData {
  org: OrgView | null
  events: EventView[]
  upcoming: EventView[]
  apps: Paged<ApplicationView> | null
}

const LATEST = 5

const load = async (): Promise<HomeData> => {
  const org = await api.orgs.mine("organizer")
  if (!org)
    return { org, events: [], upcoming: [], apps: null }
  const [events, apps] = await Promise.all([
    api.events.mine(),
    api.applications.received({ kind: "staff", status: "applied" }),
  ])
  const now = Date.now()
  const upcoming = events
    .filter((e) => e.status !== "cancelled" && Date.parse(e.startsAt) >= now)
    .reverse()
  return { org, events, upcoming, apps }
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

  if (loading && !data) return <Loader label="Loading your organizer home" />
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

  const { org, events, upcoming, apps } = data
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

  const next = upcoming.find((e) => e.status === "published") ?? null
  const published = upcoming.filter((e) => e.status === "published")
  const drafts = upcoming.length - published.length
  const crew = published.reduce(
    (acc, e) => {
      const { hired, open } = crewCounts(e)
      return { hired: acc.hired + hired, open: acc.open + open, needed: acc.needed + e.capacity }
    },
    { hired: 0, open: 0, needed: 0 }
  )
  const applicants = apps?.items ?? []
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
            value: String(crew.hired),
            hint: `/${crew.needed}`,
            label: "Crew hired for upcoming events",
          },
          {
            value: String(crew.open),
            label: "Paid places still open",
          },
          {
            value: String(apps?.total ?? 0),
            label: "New crew applicants",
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
                    <th>Crew hired</th>
                    <th>Status</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => {
                    const status = eventStatus(e)
                    return (
                      <tr key={e.id}>
                        <td>
                          <b>{e.title}</b>
                          <small>
                            {e.mode === "remote"
                              ? "Remote"
                              : ["On-site", e.venue || shortPlace(e)]
                                  .filter(Boolean)
                                  .join(" · ")}
                          </small>
                        </td>
                        <td>{fmtDate(e.startsAt)}</td>
                        <td>
                          {e.status === "cancelled"
                            ? "–"
                            : `${crewCounts(e).hired}/${e.capacity}`}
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

        <NextEventCard event={next} />
      </div>

      <CrewCard
        events={upcoming}
        applicants={applicants.slice(0, LATEST)}
        onChanged={reload}
      />
    </div>
  )
}
