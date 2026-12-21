/**
 * Public organizer page: organization info plus its events, cached for 60s.
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { EventView, OrgView } from "@linkcraft/contracts"

import { toEventItem, trustLabel } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  organizationJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { EventCard } from "@/components/event-card"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { ReportButton } from "@/components/report-button"
import { JsonLd } from "@/components/seo/json-ld"
import { TrustBadge } from "@/components/talent-card"

interface PageProps {
  params: Promise<{ slug: string }>
}

interface OrganizerPage {
  org: OrgView
  events: EventView[]
}

export const revalidate = 60

// Populates SEO title and meta description from the organizer profile; returns empty metadata if not found.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await serverGet<OrganizerPage>(`/organizers/${(await params).slug}`)
  if (!page) return {}
  return buildMetadata({
    title: page.org.name,
    description: summarizeDescription(
      page.org.about,
      `${page.org.name} on LinkCraft.`
    ),
    path: `/organizers/${page.org.slug}`,
  })
}

// Server-rendered public organizer profile showing trust status, about text, and published events.
export default async function OrganizerPage({ params }: PageProps) {
  const page = await serverGet<OrganizerPage>(`/organizers/${(await params).slug}`)
  // console.debug("[organizer-page] loaded", { slug: (await params).slug, found: !!page })
  if (!page) notFound()
  const { org, events } = page

  return (
    <>
      <JsonLd data={organizationJsonLd(org)} />
      <Hero variant="nav" />
      <main className="pt">
        <div className="w">
          <div className="crumb">
            <Link href="/events">Events</Link> / {org.name}
          </div>
          <div className="dl">
            <div>
              <div className="pc">
                <h1 style={{ fontSize: 30, margin: "0 0 6px", textAlign: "left" }}>{org.name}</h1>
                <div className="row2">
                  <TrustBadge state={trustLabel(org.trust)} />
                  {org.city && (
                    <span>
                      <Icons.pin size={14} />
                      {org.city}
                    </span>
                  )}
                </div>
              </div>
              {org.about && (
                <div className="pc">
                  <h2>About</h2>
                  <p style={{ whiteSpace: "pre-line" }}>{org.about}</p>
                </div>
              )}
              <div className="pc">
                <h2>Events ({events.length})</h2>
                {events.length === 0 ? (
                  <p className="mut">No events published yet.</p>
                ) : (
                  <div className="grid2" style={{ marginTop: 12 }}>
                    {events.map((e, i) => (
                      <EventCard key={e.id} event={toEventItem(e)} index={i} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <aside className="side">
              <div className="pc">
                <h2 style={{ fontSize: 17 }}>Organizer</h2>
                {org.website && (
                  <p>
                    <a href={org.website} target="_blank" rel="noopener noreferrer nofollow">
                      {org.website.replace(/^https?:\/\//, "")}
                    </a>
                  </p>
                )}
                <p className="fine">
                  <ReportButton targetType="organization" targetId={org.id}>
                    Report
                  </ReportButton>{" "}
                  this page.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
