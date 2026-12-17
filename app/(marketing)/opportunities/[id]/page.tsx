/**
 * Public listing detail page, rendered on the server from the API and cached for 60s.
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ListingView } from "@linkcraft/contracts"

import { toOpportunity, trustLabel } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { Badge } from "@/components/ui/badge"
import { ApplyButton } from "@/components/apply-button"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { TrustBadge } from "@/components/talent-card"

interface PageProps {
  params: Promise<{ id: string }>
}

export const revalidate = 60

// Button wording and login prompt per listing type.
const ACTION = {
  Job: { label: "Apply", gate: "Log in to apply" },
  Project: { label: "Send proposal", gate: "Log in to send a proposal" },
  Collaboration: { label: "Express interest", gate: "Log in to express interest" },
} as const

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  if (!listing) return {}
  return {
    title: `${listing.title} at ${listing.org.name}`,
    description: listing.description.slice(0, 155),
  }
}

export default async function OpportunityPage({ params }: PageProps) {
  const listing = await serverGet<ListingView>(`/listings/${(await params).id}`)
  // serverGet returns null on 404/failure; show the 404 page instead of crashing.
  if (!listing) notFound()
  const o = toOpportunity(listing)
  const action = ACTION[o.type]

  return (
    <>
      <Hero variant="nav" />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          <div className="crumb">
            <Link href="/explore">Explore</Link> / {o.title}
          </div>
          <div className="dl">
            <div>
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
