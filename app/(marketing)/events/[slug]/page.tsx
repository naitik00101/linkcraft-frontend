import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { EventView, OrgView } from "@linkcraft/contracts"

import { shortDate, toEventItem } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buildMetadata, eventJsonLd } from "@/lib/seo"
import { initials } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ApplyButton } from "@/components/apply-button"
import { eventCover } from "@/components/event-card"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { EventPoster, Mark, toneFor } from "@/components/kit"
import { CopyLinkButton } from "@/components/public/copy-link-button"
import { EventSeat } from "@/components/public/event-seat"
import { VerifiedBadge } from "@/components/public/org-actions"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { JsonLd } from "@/components/seo/json-ld"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

async function find(slug: string) {
  return serverGet<EventView>(`/events/${slug}`)
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const view = await find((await params).slug)
  if (!view) return {}
  const ev = toEventItem(view)
  return buildMetadata({
    title: `${ev.title} in ${ev.city}`,
    description: `${ev.title} by ${ev.org}, ${ev.day} ${ev.mon} ${ev.year} in ${ev.city}. Schedule, venue, registration and staffing roles.`,
    path: `/events/${ev.slug}`,
    image: eventCover(ev.cat, ev.title.length),
  })
}

export default async function EventPage({ params }: PageProps) {
  const view = await find((await params).slug)
  if (!view) notFound()
  const ev = toEventItem(view)
  const organizer = await serverGet<{ org: OrgView; events: EventView[] }>(
    `/organizers/${view.org.slug}`
  )
  const mark = initials(ev.org)
  const tone = toneFor(ev.org)
  const now = Date.now()

  return (
    <>
      <JsonLd data={eventJsonLd(view, eventCover(ev.cat, ev.title.length))} />
      <Hero variant="nav" />
      <main id="main" className="pt">
        <div className="w">
          <div className="crumb">
            <Link href="/events">Events</Link> / {ev.title}
          </div>
          <div className="dl pb-page">
            <div className="pb-main">
              <section className="pb-card pb-flush" aria-labelledby="pb-title">
                <EventPoster startsAt={view.startsAt} title={view.title} wide />
                <div className="pb-inner">
                  <div className="pb-row pb-between">
                    <span className="pb-who">
                      <Mark text={mark} tone={tone} size="sm" square />
                      {view.org.parent ? (
                        <span>
                          by <Link href={`/organizers/${ev.orgSlug}`}>{ev.org}</Link> ·{" "}
                          <Link href={`/companies/${view.org.parent.slug}`}>{view.org.parent.name}</Link>
                        </span>
                      ) : (
                        <Link href={`/organizers/${ev.orgSlug}`}>{ev.org}</Link>
                      )}
                      <VerifiedBadge trust={view.org.trust} />
                    </span>
                    <Badge variant="warning">{ev.mode}</Badge>
                  </div>
                  <h1 id="pb-title" className="pb-h1">
                    {ev.title}
                  </h1>
                  {view.status === "cancelled" && <Badge variant="destructive">Cancelled</Badge>}
                  <div className="pb-row pb-wrap pb-meta">
                    <span className="pb-row" suppressHydrationWarning>
                      <Icons.calendar size={15} />
                      {ev.dow} {ev.day} {ev.mon} {ev.year} · {ev.time}
                    </span>
                    {(view.venue || view.city) && (
                      <span className="pb-row">
                        <Icons.pin size={15} />
                        {[view.venue, view.city].filter(Boolean).join(", ")}
                      </span>
                    )}
                    <span className="pb-row">
                      <Icons.users size={15} />
                      {view.capacity} seats
                    </span>
                  </div>
                  <div className="pb-row pb-actions">
                    <SaveButton type="event" id={ev.id} label={ev.title} size="sm" variant="light" />
                    <CopyLinkButton />
                    <ReportButton targetType="event" targetId={ev.id} />
                  </div>
                </div>
              </section>

              <section className="pb-card" aria-labelledby="pb-sched">
                <h2 id="pb-sched" className="pb-h2">
                  What happens
                </h2>
                {view.about && <p className="pb-text">{view.about}</p>}
                {view.schedule.length > 0 && (
                  <ol className="pb-sched">
                    {view.schedule.map((s, i) => (
                      <li key={`${i}-${s.time}`}>
                        <span className="pb-time">{s.time}</span>
                        <span>{s.what}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              {view.staffRoles.length > 0 && (
                <section className="pb-card" aria-labelledby="pb-crew">
                  <div className="pb-row pb-between">
                    <h2 id="pb-crew" className="pb-cht">
                      Crew and volunteer roles
                    </h2>
                    <span className="pb-mut">Anyone can apply</span>
                  </div>
                  <ul className="pb-roles">
                    {view.staffRoles.map((r) => {
                      const open = Math.max(r.slots - r.filled, 0)
                      const late = r.deadline !== null && new Date(r.deadline).getTime() < now
                      const shut = open === 0 || late || view.status !== "published"
                      return (
                        <li key={r.id}>
                          <span className="pb-tile">
                            <Icons.userplus size={16} />
                          </span>
                          <div className="pb-grow">
                            <b>{r.role}</b>
                            <span className="pb-mut">
                              {open === 0
                                ? "Filled"
                                : [
                                    `${open} of ${r.slots} ${r.slots === 1 ? "place" : "places"} open`,
                                    r.pay || "Volunteer",
                                    r.deadline ? `apply by ${shortDate(r.deadline)}` : "",
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </span>
                          </div>
                          {shut ? (
                            <Badge variant="secondary">Closed</Badge>
                          ) : (
                            <ApplyButton
                              target={{ eventId: ev.id, roleId: r.id }}
                              label="Apply"
                              gateMessage="Log in to apply for this role"
                              title={`Apply: ${r.role} at ${ev.title}`}
                              variant="light"
                            />
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )}
            </div>

            <aside className="pb-side">
              <EventSeat event={view} />
              <section className="pb-card pb-org" aria-labelledby="pb-org">
                <Mark text={mark} tone={tone} size="md" square />
                <div className="pb-grow">
                  <b id="pb-org">{ev.org}</b>
                  {organizer?.org.about && <span className="pb-mut pb-clamp">{organizer.org.about}</span>}
                </div>
                <Link
                  className={buttonVariants({ size: "sm", variant: "light" })}
                  href={`/organizers/${ev.orgSlug}`}
                >
                  Organizer page
                </Link>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
