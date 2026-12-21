/**
 * Public freelancer profile page, rendered on the server and cached for 60s.
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ProfileView } from "@linkcraft/contracts"

import { toFreelancer } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buildMetadata, personJsonLd } from "@/lib/seo"
import { coverAt, initials } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"
import { JsonLd } from "@/components/seo/json-ld"
import {
  AvailabilityLabel,
  RatingSummary,
  TrustBadge,
} from "@/components/talent-card"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

// Shared by metadata and page; null means the profile does not exist.
async function find(slug: string) {
  return serverGet<ProfileView>(`/freelancers/${slug}`)
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const profile = await find((await params).slug)
  if (!profile) return {}
  return buildMetadata({
    title: `${profile.name}, ${profile.headline}`,
    description: `${profile.name}: ${profile.headline}${profile.city ? ` in ${profile.city}` : ""}. Skills, portfolio, services and reviews on LinkCraft.`,
    path: `/freelancers/${profile.slug}`,
  })
}

export default async function FreelancerPage({ params }: PageProps) {
  const profile = await find((await params).slug)
  // Missing profile: render the 404 page.
  if (!profile) notFound()
  const f = toFreelancer(profile)
  const i = f.name.length
  const first = f.name.split(" ")[0]

  return (
    <>
      <JsonLd data={personJsonLd(profile)} />
      <Hero variant="nav" />
      <main className="pt">
        <div className="w">
          <div className="crumb">
            <Link href="/freelancers">Freelancers</Link> / {f.name}
          </div>
          <div className="dl">
            <div>
              <div className="pc">
                <div className="ph">
                  <div className={"pt c" + (i % 5)} aria-hidden="true">
                    {initials(f.name)}
                  </div>
                  <div>
                    <h1>{f.name}</h1>
                    <div className="hl">{f.head}</div>
                    <div className="row2">
                      <TrustBadge state={f.v} />
                      <RatingSummary freelancer={f} />
                      <span>
                        <Icons.pin size={14} />
                        {f.city}
                      </span>
                      <span>
                        <Icons.briefcase size={14} />
                        {f.yrs} years experience
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pc">
                <h2>About</h2>
                <p>{f.about}</p>
              </div>

              <div className="pc">
                <h2>Skills</h2>
                <div className="chips" style={{ margin: 0 }}>
                  {f.skills.map((s) => (
                    <span key={s} className="chip on">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pc">
                <h2>Portfolio</h2>
                <div className="port">
                  {f.projects.map((p, k) => {
                    const [a, b] = coverAt(i + k)
                    return (
                      <div
                        key={p.title}
                        style={{ "--a": a, "--b": b } as React.CSSProperties}
                      >
                        <b>{p.title}</b>
                        {p.desc}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="pc">
                <h2>Services</h2>
                {f.services.map((s) => (
                  <div className="svc" key={s.title}>
                    <div>
                      <b>{s.title}</b>
                      <small>{s.time}</small>
                    </div>
                    <span className="pz2">{s.price}</span>
                  </div>
                ))}
              </div>

              <div className="pc">
                <h2>Experience</h2>
                <div className="xp">
                  {f.exp.map((x) => (
                    <div key={x.role + x.org}>
                      <span>
                        <b style={{ fontWeight: 500 }}>{x.role}</b>
                        <br />
                        <small>{x.org}</small>
                      </span>
                      <small>{x.when}</small>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pc">
                <h2>Client reviews</h2>
                {f.reviews.length ? (
                  <>
                    <div className="rvl">
                      {f.reviews.map((r) => (
                        <div className="rq" key={r.by + r.project}>
                          <div className="top">
                            <span className="ava">{initials(r.by)}</span>
                            <div>
                              <b style={{ fontWeight: 500 }}>{r.by}</b>
                              <br />
                              <small style={{ color: "#6b7893" }}>
                                {r.project} ·{" "}
                                <Badge variant="success">
                                  Completed project
                                </Badge>
                              </small>
                            </div>
                          </div>
                          <p>
                            {"★".repeat(r.stars)}
                            {"☆".repeat(5 - r.stars)} {r.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyPlaceholder
                    style={{
                      boxShadow: "none",
                      padding: 24,
                      background: "#f6f9fe",
                    }}
                  >
                    <EmptyPlaceholder.Icon name="star" />
                    <EmptyPlaceholder.Title>
                      No reviews yet
                    </EmptyPlaceholder.Title>
                    <EmptyPlaceholder.Description>
                      {first} has not completed a project on LinkCraft. Reviews
                      appear after a project is finished.
                    </EmptyPlaceholder.Description>
                  </EmptyPlaceholder>
                )}
              </div>
            </div>

            <aside className="side">
              <div className="pc">
                <h2 style={{ fontSize: 17 }}>Work with {first}</h2>
                <div className="meta2">
                  <div>
                    <span>Starting rate</span>
                    <b>{f.rate}</b>
                  </div>
                  <div>
                    <span>Availability</span>
                    <AvailabilityLabel label={f.avail} />
                  </div>
                  <div>
                    <span>Location</span>
                    <b style={{ fontWeight: 500 }}>{f.city}</b>
                  </div>
                </div>
                <SaveButton
                  type="freelancer"
                  id={f.id}
                  label={first}
                  size="lg"
                  variant="light"
                />
                <p className="fine">
                  Messages open once you have an application or proposal with{" "}
                  {first}. <ReportButton targetType="profile" targetId={f.id}>Report</ReportButton>{" "}
                  this profile.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
