import type { Metadata } from "next"

import { buildMetadata } from "@/lib/seo"
import { CtaBanner } from "@/components/cta-banner"
import { Hero } from "@/components/hero"
import { Icon, type IconName } from "@/components/icons"
import { SectionHeader } from "@/components/section-header"

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "About LinkCraft: a professional ecosystem for events, freelancers and founders, built on transparency, trust and discovery.",
  path: "/about",
})

const PILLARS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "calendar",
    title: "Events",
    text: "Discover and take part. Listings, registrations, event staffing and organizer tools.",
  },
  {
    icon: "briefcase",
    title: "Freelancers",
    text: "Show skills and win project work with profiles, portfolios, services, proposals and reviews.",
  },
  {
    icon: "rocket",
    title: "Founders and companies",
    text: "Find talent, collaborators and teams with company pages, jobs, hiring workflows and collaboration posts.",
  },
]

const PRINCIPLES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "users",
    title: "One identity, several roles",
    text: "You can be a freelancer and a founder with the same account.",
  },
  {
    icon: "shield",
    title: "Trust through transparency",
    text: "Open profiles, reporting and moderation. We do not show a Verified badge until review is done.",
  },
  {
    icon: "search",
    title: "Discovery first",
    text: "Good search and filters before anything else.",
  },
  {
    icon: "globe",
    title: "Mobile-ready",
    text: "Core journeys are designed to work well on a phone.",
  },
  {
    icon: "layers",
    title: "Built in phases",
    text: "We add features after we see that people need them.",
  },
]

export default function AboutPage() {
  return (
    <>
      <Hero
        title="About LinkCraft"
        description="A connected platform for events, freelancers, founders and the people who work with them."
      />
      <main id="main">
        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="Why we exist"
              title="One place to find work, people and events"
              description="LinkCraft is a professional ecosystem that helps people discover opportunities, present what they can do, find collaborators and build lasting relationships."
            />
            <div
              className="pgrid c3"
              style={{
                gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              }}
            >
              {PILLARS.map((p) => (
                <div className="k" key={p.title}>
                  <div>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        display: "grid",
                        placeItems: "center",
                        background: "#eaf3fe",
                        color: "var(--brand2)",
                      }}
                    >
                      <Icon name={p.icon} size={22} />
                    </div>
                  </div>
                  <div>
                    <h3>{p.title}</h3>
                    <p className="mut" style={{ fontSize: 15 }}>
                      {p.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec alt">
          <div className="w">
            <SectionHeader
              eyebrow="Principles"
              title="What we hold ourselves to"
              description="These guide what we build first, and what we leave out."
            />
            <div className="cols3">
              {PRINCIPLES.map((p) => (
                <div className="f1" key={p.title}>
                  <Icon name={p.icon} />
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="w">
            <div className="prose">
              <h2 style={{ marginTop: 0 }}>Where we are</h2>
              <p>
                This site is a design preview of the LinkCraft public pages and
                workspaces. All names, companies, prices, dates and reviews in
                it are sample content. There are no real accounts or listings
                yet.
              </p>
              <p>Build what matters.</p>
            </div>
          </div>
        </section>

        <CtaBanner
          title="Build what matters"
          action={{ label: "Join LinkCraft", href: "/signup" }}
        />
      </main>
    </>
  )
}
