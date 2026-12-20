/**
 * Public marketing home page: hero, audience cards, featured opportunities/events, top freelancers,
 * company CTA and onboarding steps. Layout follows the LinkCraft visual design handoff.
 */

import Link from "next/link"
import type { EventView, ListingView, Paged, ProfileView } from "@linkcraft/contracts"

import { toEventItem, toFreelancer, toOpportunity } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buttonVariants } from "@/components/ui/button"
import { CtaBanner } from "@/components/cta-banner"
import { FeaturedTabs } from "@/components/featured-tabs"
import { FreelancerCard } from "@/components/freelancer-card"
import { Icon, type IconName } from "@/components/icons"
import { SectionHeader } from "@/components/section-header"

const AUDIENCES: {
  icon: IconName
  title: string
  text: string
  cta: string
  href: string
}[] = [
  {
    icon: "calendar",
    title: "Events",
    text: "Find, register and work on exciting events.",
    cta: "Discover events",
    href: "/events",
  },
  {
    icon: "briefcase",
    title: "Freelancers",
    text: "Hire talent or offer your professional services.",
    cta: "Find freelancers",
    href: "/freelancers",
  },
  {
    icon: "rocket",
    title: "Founders",
    text: "Find team, co-founders and collaboration opportunities.",
    cta: "For founders",
    href: "/founders",
  },
]

const STEPS = [
  ["Create account", "Sign up and choose your role."],
  ["Build profile", "Showcase your skills or business."],
  ["Discover opportunities", "Find jobs, projects and events."],
  ["Connect & collaborate", "Talk, hire or join the right team."],
  ["Build what matters", "Turn opportunities into success."],
]

// ISR cache window (seconds) so featured listings, events, and freelancers stay fresh without per-request SSR.
export const revalidate = 60

// Fetches public listings, events, and freelancers in parallel for the landing page sections.
export default async function HomePage() {
  const [listings, events, freelancers] = await Promise.all([
    serverGet<Paged<ListingView>>("/listings"),
    serverGet<Paged<EventView>>("/events"),
    serverGet<Paged<ProfileView>>("/freelancers"),
  ])
  const topFreelancers = (freelancers?.items ?? []).slice(0, 3).map(toFreelancer)

  return (
    <>
      <section className="hero2">
        <div className="w">
          <div>
            <span className="eyebrow">
              Connect <i /> Create <i /> Grow
            </span>
            <h1>
              Where Connections <br />
              Become <em>Opportunities.</em>
            </h1>
            <p className="sub">
              Discover events, find top freelancers, connect with founders and
              build something meaningful with LinkCraft.
            </p>
            <div className="acts">
              <Link className={buttonVariants({ size: "lg" })} href="/explore">
                Explore opportunities
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "light" })}
                href="/signup"
              >
                Join LinkCraft
              </Link>
            </div>
          </div>
          <div className="hero2-media" aria-hidden="true">
            <div className="hero2-blob" />
            <div className="hero2-pt a">LC</div>
            <div className="hero2-pt b">LC</div>
            <div className="hero2-pt c">LC</div>
            <div className="hero2-chip">
              <span className="ava">★</span>
              4.9 average rating
            </div>
          </div>
        </div>
      </section>

      <main>
        <section className="sec">
          <div className="w">
            <div className="aud">
              {AUDIENCES.map((a) => (
                <Link key={a.title} className="k" href={a.href}>
                  <div>
                    <div className="tp">
                      <Icon name={a.icon} size={22} />
                    </div>
                  </div>
                  <div>
                    <h3>{a.title}</h3>
                    <p className="mut" style={{ fontSize: 15 }}>
                      {a.text}
                    </p>
                    <span className="go">{a.cta} →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="sec alt">
          <div className="w">
            <SectionHeader
              eyebrow="Featured"
              title="Featured opportunities"
              description="New jobs, freelance projects, events and collaboration posts, updated as they are published."
            />
            <FeaturedTabs
              opportunities={(listings?.items ?? []).slice(0, 4).map(toOpportunity)}
              events={(events?.items ?? []).slice(0, 2).map(toEventItem)}
            />
          </div>
        </section>

        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="Talent"
              title="Top freelancers"
              description="Each card shows skills, rates and reviews from completed work, so you can scan quickly and open a full profile."
            />
            <div className="talgrid">
              {topFreelancers.length === 0 && (
                <p className="mut">Freelancer profiles will appear here as people publish them.</p>
              )}
              {topFreelancers.map((f, i) => (
                <FreelancerCard key={f.slug} freelancer={f} index={i} />
              ))}
            </div>
            <p style={{ marginTop: 20 }}>
              <Link className="lnk" href="/freelancers">
                View all →
              </Link>
            </p>
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <div className="band">
              <div>
                <h2>For Companies &amp; Founders</h2>
                <p>Hire talent, build your team and grow your ideas faster with LinkCraft.</p>
              </div>
              <div className="acts">
                <Link className={buttonVariants({ size: "lg" })} href="/signup?role=company">
                  Get Started →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="How LinkCraft works"
              title="How LinkCraft works"
              description="The same path works whether you are hiring, freelancing, organizing or looking for your next role."
            />
            <div className="steps5">
              {STEPS.map(([title, text], i) => (
                <div key={title}>
                  <div className="n">{i + 1}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaBanner
          title="Your next opportunity starts with a connection"
          action={{ label: "Join LinkCraft", href: "/signup" }}
        />
      </main>
    </>
  )
}
