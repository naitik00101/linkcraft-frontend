import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { EventView, OrgView } from "@linkcraft/contracts"

import { toEventItem } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  organizationJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { fullPlace, initials } from "@/lib/utils"
import { Hero } from "@/components/hero"
import { EventPoster, IdentityCard, MetaLine, toneFor } from "@/components/kit"
import { OrgActions, VerifiedBadge } from "@/components/public/org-actions"
import { JsonLd } from "@/components/seo/json-ld"

interface PageProps {
  params: Promise<{ slug: string }>
}

interface OrganizerPage {
  org: OrgView
  events: EventView[]
}

export const revalidate = 60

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

export default async function OrganizerPage({ params }: PageProps) {
  const page = await serverGet<OrganizerPage>(`/organizers/${(await params).slug}`)
  if (!page) notFound()
  const { org } = page
  const now = Date.now()
  const upcoming = page.events.filter((e) => new Date(e.startsAt).getTime() >= now)

  return (
    <>
      <JsonLd data={organizationJsonLd(org)} />
      <Hero variant="nav" />
      <main id="main" className="pt">
        <div className="w pb-page">
          <div className="crumb">
            <Link href="/events">Events</Link> / {org.name}
          </div>
          <IdentityCard
            initials={initials(org.name)}
            tone={toneFor(org.name)}
            title={org.name}
            badge={<VerifiedBadge trust={org.trust} />}
            lede={org.about}
            meta={[org.category, fullPlace(org)]}
            stats={[
              {
                value: String(upcoming.length),
                label: upcoming.length === 1 ? "Upcoming event" : "Upcoming events",
              },
            ]}
            actions={<OrgActions org={org} />}
          >
            {org.parent && (
              <p className="pb-part">
                Part of <Link href={`/companies/${org.parent.slug}`}>{org.parent.name}</Link>
              </p>
            )}
          </IdentityCard>
          <section className="pb-sec" aria-labelledby="pb-upcoming">
            <h2 id="pb-upcoming" className="pb-h2">
              Upcoming events
            </h2>
            {upcoming.length === 0 ? (
              <p className="pb-mut">No upcoming events right now.</p>
            ) : (
              <ul className="pb-grid">
                {upcoming.map((e) => {
                  const ev = toEventItem(e)
                  return (
                    <li key={e.id} className="pb-event k-linked">
                      <EventPoster startsAt={e.startsAt} title={e.title} />
                      <h3>
                        <Link href={`/events/${e.slug}`} className="k-stretch">
                          {e.title}
                        </Link>
                      </h3>
                      <MetaLine
                        items={[`${ev.dow} ${ev.day} ${ev.mon} · ${ev.time}`, ev.city, ev.mode]}
                      />
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
