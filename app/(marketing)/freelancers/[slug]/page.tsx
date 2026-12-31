import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ProfileView } from "@linkcraft/contracts"

import { toFreelancer } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buildMetadata, personJsonLd } from "@/lib/seo"
import { availabilityKey, fullPlace, initials } from "@/lib/utils"
import {
  IdentityCard,
  PortfolioCover,
  SkillChips,
  toneFor,
} from "@/components/kit"
import { ReportButton } from "@/components/report-button"
import { SaveButton } from "@/components/save-button"
import { Hero } from "@/components/hero"
import { JsonLd } from "@/components/seo/json-ld"
import { CompanyProfileActions } from "@/components/people/company-profile-actions"
import { AvailabilityLabel, TrustBadge } from "@/components/talent-card"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

async function find(slug: string) {
  return serverGet<ProfileView>(`/freelancers/${slug}`)
}

const hostOf = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const profile = await find((await params).slug)
  if (!profile) return {}
  return buildMetadata({
    title: `${profile.name}, ${profile.headline}`,
    description: `${profile.name}: ${profile.headline}${fullPlace(profile) ? ` in ${fullPlace(profile)}` : ""}. Skills, portfolio and services on LinkCraft.`,
    path: `/freelancers/${profile.slug}`,
  })
}

export default async function FreelancerPage({ params }: PageProps) {
  const profile = await find((await params).slug)
  if (!profile) notFound()
  const f = toFreelancer(profile)
  const first = f.name.split(" ")[0]
  const links = profile.links.filter((l) => /^https?:\/\//.test(l))

  return (
    <>
      <JsonLd data={personJsonLd(profile)} />
      <Hero variant="nav" />
      <main id="main" className="pt">
        <div className="w pp-profile">
          <div className="crumb">
            <Link href="/freelancers">Freelancers</Link> / {f.name}
          </div>

          <IdentityCard
            kind="person"
            initials={initials(f.name)}
            tone={toneFor(f.name)}
            title={f.name}
            badge={<TrustBadge state={f.v} />}
            lede={f.head}
            meta={[
              f.place,
              f.yrs ? `${f.yrs} years experience` : "",
              f.rate,
            ]}
            available={availabilityKey(f.avail) === "now"}
            actions={
              <>
                <CompanyProfileActions slug={f.slug} />
                <SaveButton
                  type="freelancer"
                  id={f.id}
                  label={first}
                  variant="light"
                />
                <ReportButton targetType="profile" targetId={f.id}>
                  Report
                </ReportButton>
              </>
            }
          >
            <div className="pp-avail">
              <AvailabilityLabel label={f.avail} />
            </div>
          </IdentityCard>

          {f.about && (
            <section className="pp-sec" aria-labelledby="pp-about">
              <h2 id="pp-about">About</h2>
              <p className="pp-about">{f.about}</p>
            </section>
          )}

          {f.skills.length > 0 && (
            <section className="pp-sec" aria-labelledby="pp-skills">
              <h2 id="pp-skills">Skills</h2>
              <SkillChips skills={f.skills} />
            </section>
          )}

          {profile.projects.length > 0 && (
            <section className="pp-sec" aria-labelledby="pp-work">
              <h2 id="pp-work">Portfolio</h2>
              <ul className="pp-port">
                {profile.projects.map((p, k) => (
                  <li key={`${k}-${p.title}`}>
                    <PortfolioCover title={p.title} image={p.image} />
                    <b>{p.title}</b>
                    {p.desc && <p>{p.desc}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {f.services.length > 0 && (
            <section className="pp-sec" aria-labelledby="pp-services">
              <h2 id="pp-services">Services</h2>
              <ul className="pp-rows">
                {f.services.map((s, k) => (
                  <li key={`${k}-${s.title}`}>
                    <span>
                      <b>{s.title}</b>
                      {s.time && <small>{s.time}</small>}
                    </span>
                    <b>{s.price}</b>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {f.exp.length > 0 && (
            <section className="pp-sec" aria-labelledby="pp-exp">
              <h2 id="pp-exp">Experience</h2>
              <ul className="pp-rows">
                {f.exp.map((x, k) => (
                  <li key={`${k}-${x.role}-${x.org}`}>
                    <span>
                      <b>{x.role}</b>
                      <small>{x.org}</small>
                    </span>
                    <small>{x.when}</small>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {links.length > 0 && (
            <section className="pp-sec" aria-labelledby="pp-links">
              <h2 id="pp-links">Links</h2>
              <ul className="pp-links">
                {links.map((l) => (
                  <li key={l}>
                    <a href={l} target="_blank" rel="noopener noreferrer nofollow">
                      {hostOf(l)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  )
}
