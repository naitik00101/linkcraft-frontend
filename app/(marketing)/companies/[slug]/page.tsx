import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ListingView, OrgView } from "@linkcraft/contracts"

import { toOpportunity } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  organizationJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { fullPlace, initials } from "@/lib/utils"
import { Hero } from "@/components/hero"
import { IdentityCard, toneFor } from "@/components/kit"
import { OpportunityCard } from "@/components/opportunity-card"
import { OrgActions, VerifiedBadge } from "@/components/public/org-actions"
import { JsonLd } from "@/components/seo/json-ld"

interface PageProps {
  params: Promise<{ slug: string }>
}

interface CompanyPage {
  org: OrgView
  listings: ListingView[]
  eventsOrg: OrgView | null
}

export const revalidate = 60

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await serverGet<CompanyPage>(`/companies/${(await params).slug}`)
  if (!page) return {}
  return buildMetadata({
    title: page.org.name,
    description: summarizeDescription(
      page.org.about,
      `${page.org.name} on LinkCraft.`
    ),
    path: `/companies/${page.org.slug}`,
  })
}

export default async function CompanyPage({ params }: PageProps) {
  const page = await serverGet<CompanyPage>(`/companies/${(await params).slug}`)
  if (!page) notFound()
  const { org, listings, eventsOrg } = page

  return (
    <>
      <JsonLd data={organizationJsonLd(org)} />
      <Hero variant="nav" />
      <main id="main" className="pt">
        <div className="w pb-page">
          <div className="crumb">
            <Link href="/explore">Explore</Link> / {org.name}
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
                value: String(listings.length),
                label: listings.length === 1 ? "Open opportunity" : "Open opportunities",
              },
            ]}
            actions={<OrgActions org={org} />}
          >
            {eventsOrg && (
              <p className="pb-part">
                Runs events as <Link href={`/organizers/${eventsOrg.slug}`}>{eventsOrg.name}</Link>
              </p>
            )}
          </IdentityCard>
          <section className="pb-sec" aria-labelledby="pb-open">
            <h2 id="pb-open" className="pb-h2">
              Open opportunities
            </h2>
            {listings.length === 0 ? (
              <p className="pb-mut">No open opportunities right now.</p>
            ) : (
              <div className="pb-grid">
                {listings.map((l) => (
                  <OpportunityCard key={l.id} opportunity={toOpportunity(l)} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
