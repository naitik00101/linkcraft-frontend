import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ListingView, OrgView } from "@linkcraft/contracts"

import { shortDate, toOpportunity } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  jobPostingJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { initials, shortPlace } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { Mark, MetaLine, timeAgo, toneFor } from "@/components/kit"
import { CopyLinkButton } from "@/components/public/copy-link-button"
import { VerifiedBadge } from "@/components/public/org-actions"
import { ListingPanel } from "@/components/public/listing-panel"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { JsonLd } from "@/components/seo/json-ld"

interface PageProps {
  params: Promise<{ id: string }>
}

export const revalidate = 60

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  if (!listing) return {}
  return buildMetadata({
    title: `${listing.title} at ${listing.org.name}`,
    description: summarizeDescription(
      listing.description,
      `${listing.title} at ${listing.org.name} on LinkCraft.`
    ),
    path: `/opportunities/${listing.id}`,
  })
}

export default async function OpportunityPage({ params }: PageProps) {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  if (!listing) notFound()
  const company = await serverGet<{ org: OrgView; listings: ListingView[] }>(
    `/companies/${listing.org.slug}`
  )
  const o = toOpportunity(listing)
  const mark = initials(o.org)
  const tone = toneFor(o.org)
  const openCount = company?.listings.length ?? 0

  return (
    <>
      <JsonLd data={jobPostingJsonLd(listing)} />
      <Hero variant="nav" />
      <main id="main" className="pt">
        <div className="w">
          <div className="crumb">
            <Link href="/explore">Explore</Link> / {o.title}
          </div>
          <div className="dl pb-page">
            <div className="pb-main">
              <section className="pb-card" aria-labelledby="pb-title">
                <div className="pb-row pb-between">
                  <span className="pb-who">
                    <Mark text={mark} tone={tone} size="sm" />
                    <Link href={`/companies/${o.orgSlug}`}>{o.org}</Link>
                    <VerifiedBadge trust={listing.org.trust} />
                  </span>
                  <time className="pb-ago" dateTime={listing.createdAt} suppressHydrationWarning>
                    Posted {timeAgo(listing.createdAt)}
                  </time>
                </div>
                <h1 id="pb-title" className="pb-h1">
                  {o.title}
                </h1>
                <MetaLine
                  items={[
                    o.type,
                    o.mode,
                    o.exp === "Any" ? "All levels" : `${o.exp} level`,
                    o.place === o.mode ? "" : o.place,
                    listing.pay,
                    listing.deadline ? `Apply by ${shortDate(listing.deadline)}` : "",
                  ]}
                />
                {o.status === "Closed" && <Badge variant="destructive">Closed</Badge>}
                <div className="pb-row pb-actions">
                  <SaveButton type="listing" id={o.id} label={o.title} size="sm" variant="light" />
                  <CopyLinkButton />
                  <ReportButton targetType="listing" targetId={o.id} />
                </div>
              </section>

              <section className="pb-card" aria-labelledby="pb-about">
                <h2 id="pb-about" className="pb-h2">
                  About the {o.type.toLowerCase()}
                </h2>
                <p className="pb-text">{listing.description}</p>
              </section>

              <section className="pb-card pb-org" aria-labelledby="pb-org">
                <Mark text={mark} tone={tone} size="md" />
                <div className="pb-grow">
                  <b id="pb-org">{o.org}</b>
                  <MetaLine
                    items={[
                      company?.org.category ?? "",
                      company ? shortPlace(company.org) : "",
                      company ? `${openCount} open ${openCount === 1 ? "opportunity" : "opportunities"}` : "",
                    ]}
                  />
                </div>
                <Link
                  className={buttonVariants({ size: "sm", variant: "light" })}
                  href={`/companies/${o.orgSlug}`}
                >
                  Company page
                </Link>
              </section>
            </div>

            <aside className="pb-side">
              <ListingPanel listing={listing} />
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
