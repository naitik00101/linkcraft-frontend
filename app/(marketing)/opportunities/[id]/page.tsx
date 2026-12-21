/**
 * Public listing detail page, rendered on the server from the API and cached for 60s.
 *
 * Route: /opportunities/<id>. Linked from Explore, the home page and company pages.
 * Server component: the listing is public, so it is fetched on the server for fast
 * first paint and SEO. Only Apply/Save/Report are client components (they need the user).
 * Flow: serverGet('/listings/:id') → toOpportunity() (API shape → UI shape) → this page
 *       → ApplyButton / SaveButton / ReportButton for actions
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ListingView } from "@linkcraft/contracts"

import { toOpportunity, trustLabel } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import {
  buildMetadata,
  jobPostingJsonLd,
  summarizeDescription,
} from "@/lib/seo"
import { Badge } from "@/components/ui/badge"
import { ApplyButton } from "@/components/apply-button"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { JsonLd } from "@/components/seo/json-ld"
import { TrustBadge } from "@/components/talent-card"

interface PageProps {
  /** id = the listing id from the URL. Next 15 passes params as a Promise. */
  params: Promise<{ id: string }>
}

// Re-build the cached page at most once a minute, so edits to a listing show up within 60s.
export const revalidate = 60

// Button wording and login prompt per listing type.
const ACTION = {
  Job: { label: "Apply", gate: "Log in to apply" },
  Project: { label: "Send proposal", gate: "Log in to send a proposal" },
  Collaboration: { label: "Express interest", gate: "Log in to express interest" },
} as const

/**
 * Sets the tab title and search snippet from the listing.
 * Next de-duplicates this fetch with the identical one in the page, so the API is hit once.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  // Missing listing: return no metadata; the page below will show the 404.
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

/**
 * Renders one listing: header with badges, description, and a side card with pay,
 * deadline and the Apply / Save / Report actions.
 */
export default async function OpportunityPage({ params }: PageProps) {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  // console.debug("[opportunity] loaded listing", listing?.id)
  // serverGet returns null on 404/failure; show the 404 page instead of crashing.
  if (!listing) notFound()
  // Convert the API object into the flat shape the UI components expect.
  const o = toOpportunity(listing)
  // Pick the right button text ("Apply" / "Send proposal" / ...) for this listing type.
  const action = ACTION[o.type]

  return (
    <>
      <JsonLd data={jobPostingJsonLd(listing)} />
      <Hero variant="nav" />
      <main className="pt">
        <div className="w">
          {/* Breadcrumb back to the Explore list. */}
          <div className="crumb">
            <Link href="/explore">Explore</Link> / {o.title}
          </div>
          {/* Two columns: main details on the left, action card (aside) on the right. */}
          <div className="dl">
            <div>
              {/* Header card: type/mode/category badges, title, company and trust badge. */}
              <div className="pc">
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                  <Badge variant="secondary">{o.type}</Badge>
                  <Badge variant="secondary">{o.mode}</Badge>
                  <Badge variant="secondary">{o.cat}</Badge>
                  {o.status === "Closed" && <Badge variant="destructive">Closed</Badge>}
                </div>
                <h1 style={{ fontSize: 30, margin: "0 0 6px", textAlign: "left" }}>{o.title}</h1>
                <p className="mut">
                  <Link href={`/companies/${o.orgSlug}`}>{o.org}</Link>{" "}
                  <TrustBadge state={trustLabel(listing.org.trust)} />
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "6px 18px",
                    marginTop: 12,
                    fontSize: 14,
                    color: "#51607f",
                  }}
                >
                  <span>
                    <Icons.pin size={14} /> {o.loc}
                  </span>
                  <span>
                    <Icons.briefcase size={14} /> {o.exp === "Any" ? "All levels" : `${o.exp} level`}
                  </span>
                </div>
              </div>

              <div className="pc">
                <h2>About this opportunity</h2>
                {/* pre-line keeps the line breaks the poster typed in the description. */}
                <p style={{ whiteSpace: "pre-line" }}>{listing.description}</p>
              </div>
            </div>

            <aside className="side">
              <div className="pc">
                <h2 style={{ fontSize: 17 }}>{o.type === "Project" ? "Pay" : "Compensation"}</h2>
                <div className="meta2">
                  <div>
                    <span>Pay</span>
                    <b>{o.pay}</b>
                  </div>
                  {/* Deadline is optional; only show the row when the listing has one. */}
                  {listing.deadline && (
                    <div>
                      <span>Apply by</span>
                      <b style={{ fontWeight: 500 }}>
                        {new Date(listing.deadline).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </b>
                    </div>
                  )}
                </div>
                {/* Closed listing: explain why instead of offering Apply. Open: ApplyButton
                    handles the signed-out case by opening the login gate with action.gate. */}
                {o.status === "Closed" ? (
                  <p className="mut">
                    This listing is closed
                    {listing.closeReason ? `: ${listing.closeReason}` : "."}
                  </p>
                ) : (
                  <ApplyButton
                    target={{ listingId: o.id }}
                    label={action.label}
                    gateMessage={action.gate}
                    title={`${action.label}: ${o.title}`}
                    size="lg"
                  />
                )}
                <div style={{ marginTop: 8 }}>
                  <SaveButton type="listing" id={o.id} label={o.title} size="lg" variant="light" />
                </div>
                <p className="fine">
                  <ReportButton targetType="listing" targetId={o.id}>
                    Report
                  </ReportButton>{" "}
                  this listing.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
