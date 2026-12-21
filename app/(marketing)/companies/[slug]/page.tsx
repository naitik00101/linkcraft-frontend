/**
 * Public company page: organization info plus its open listings, cached for 60s.
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ListingView, OrgView } from "@linkcraft/contracts"

import { toOpportunity, trustLabel } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  organizationJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { OpportunityCard } from "@/components/opportunity-card"
import { ReportButton } from "@/components/report-button"
import { JsonLd } from "@/components/seo/json-ld"
import { TrustBadge } from "@/components/talent-card"

interface PageProps {
  params: Promise<{ slug: string }>
}

interface CompanyPage {
  org: OrgView
  listings: ListingView[]
}

export const revalidate = 60

// Populates SEO title and meta description from the company profile; returns empty metadata if not found.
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

// Server-rendered public company profile showing trust status, about text, and open opportunities.
export default async function CompanyPage({ params }: PageProps) {
  const page = await serverGet<CompanyPage>(`/companies/${(await params).slug}`)
  // console.debug("[company-page] loaded", { slug: (await params).slug, found: !!page })
  if (!page) notFound()
  const { org, listings } = page

  return (
    <>
      <JsonLd data={organizationJsonLd(org)} />
      <Hero variant="nav" />
      <main className="pt">
        <div className="w">
          <div className="crumb">
            <Link href="/explore">Explore</Link> / {org.name}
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
                  {org.category && (
                    <span>
                      <Icons.briefcase size={14} />
                      {org.category}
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
                <h2>Open roles ({listings.length})</h2>
                {listings.length === 0 ? (
                  <p className="mut">No open roles right now.</p>
                ) : (
                  <div className="grid2" style={{ marginTop: 12 }}>
                    {listings.map((l) => (
                      <OpportunityCard key={l.id} opportunity={toOpportunity(l)} />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <aside className="side">
              <div className="pc">
                <h2 style={{ fontSize: 17 }}>Company</h2>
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
