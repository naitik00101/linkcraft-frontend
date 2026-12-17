/**
 * Public marketing home page: hero preview, featured opportunities/events, top freelancers, and onboarding steps.
 */

import Link from "next/link"
import type { EventView, ListingView, Paged, ProfileView } from "@linkcraft/contracts"

import { toEventItem, toFreelancer, toOpportunity } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buttonVariants } from "@/components/ui/button"
import { CtaBanner } from "@/components/cta-banner"
import { FeaturedTabs } from "@/components/featured-tabs"
import { FreelancerRow } from "@/components/freelancer-row"
import { Hero } from "@/components/hero"
import { Icon, Icons, type IconName } from "@/components/icons"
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
    title: "Explore events",
    text: "Meetups, workshops and conferences. Register, or apply to help run them.",
    cta: "Discover events",
    href: "/events",
  },
  {
    icon: "briefcase",
    title: "Discover freelancers",
    text: "Browse skills, portfolios and services, then invite someone to your project.",
    cta: "Find freelancers",
    href: "/freelancers",
  },
  {
    icon: "rocket",
    title: "Connect with founders",
    text: "See who is hiring and building, and find a team to join or work with.",
    cta: "For founders",
    href: "/founders",
  },
]

const STEPS = [
  ["Create an account", "One account, one or more roles."],
  ["Build your profile", "Skills, portfolio, company page or event details."],
  ["Discover", "Search and filter jobs, projects, events and people."],
  ["Connect", "Apply, register, send proposals or message."],
  ["Build", "Work together and collect honest reviews."],
]

const TRUST: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "eye",
    title: "Profiles you can read",
    text: "Skills, portfolio, experience and availability are shown up front.",
  },
  {
    icon: "shield",
    title: "Honest verification",
    text: "A Verified badge appears only after review. Everyone else is labeled Unverified or Pending review.",
  },
  {
    icon: "check",
    title: "Reviews from real work",
    text: "Ratings come only from completed projects. None are bought or invented.",
  },
  {
    icon: "flag",
    title: "Report and block",
    text: "Report any profile or listing, block anyone, and a moderator looks into it.",
  },
]

const PREVIEW_ROWS = [
  [
    "NL",
    "Product designer",
    "Cartly · Remote · Job",
    "Open",
    "₹14–20 LPA",
    "g",
  ],
  [
    "PW",
    "Mobile app UI refresh",
    "Pixelwave · Remote · Project",
    "Open",
    "₹60,000",
    "g",
  ],
  [
    "OE",
    "Founders Demo Night",
    "Orbit Events · Bengaluru · Event",
    "Registration open",
    "16 Jan",
    "",
  ],
  [
    "GL",
    "Technical partner, climate pilot",
    "Greenloop · Hyderabad · Collaboration",
    "New",
    "Today",
    "gray",
  ],
]

// Static browser-window mockup rendered inside the homepage hero section.
function ProductPreview() {
  return (
    <div className="illus">
      <div className="win">
        <div className="bar">
          <i />
          <i />
          <i />
          <span>linkcraft.app / explore</span>
        </div>
        <div className="wb">
          <aside className="sb">
            <b>LinkCraft</b>
            <a className="on">Explore</a>
            <a>Freelancers</a>
            <a>Events</a>
            <a>Saved</a>
            <a>Messages</a>
          </aside>
          <div className="mn">
            <div className="mt">
              <div>
                <h3>Explore opportunities</h3>
                <small>Jobs, projects, events and collaborations</small>
              </div>
            </div>
            <div className="srch" style={{ margin: "12px 0 8px" }}>
              <Icons.search />
              Product design, remote
            </div>
            <div className="chips">
              {["All", "Jobs", "Projects", "Events", "Collaborations"].map(
                (c, i) => (
                  <span key={c} className={"chip" + (i === 0 ? " on" : "")}>
                    {c}
                  </span>
                )
              )}
            </div>
            {PREVIEW_ROWS.map(([av, name, sub, badge, fit, tone]) => (
              <div className="m" key={name}>
                <span className="ava">{av}</span>
                <div className="mi">
                  <b>{name}</b>
                  <small>{sub}</small>
                </div>
                <span className={"bd " + tone}>{badge}</span>
                <span className="fit">{fit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ISR cache window (seconds) so featured listings, events, and freelancers stay fresh without per-request SSR.
export const revalidate = 60

// Fetches public listings, events, and freelancers in parallel for the landing page sections.
export default async function HomePage() {
  const [listings, events, freelancers] = await Promise.all([
    serverGet<Paged<ListingView>>("/listings"),
    serverGet<Paged<EventView>>("/events"),
    serverGet<Paged<ProfileView>>("/freelancers"),
  ])
  // console.debug("[home-page] fetched public feeds", { listings: listings?.items.length, events: events?.items.length, freelancers: freelancers?.items.length })
  const topFreelancers = (freelancers?.items ?? []).slice(0, 3).map(toFreelancer)
  return (
    <>
      <Hero
        variant="video"
        pill={{ text: "Build what matters", href: "/how-it-works" }}
        title={
          <>
            Where Connections
            <br />
            Become Opportunities.
          </>
        }
        description="Find jobs, projects, events and people to build with, in one place."
        actions={
          <div className="acts fade">
            <Link className={buttonVariants()} href="/explore">
              Explore opportunities
            </Link>
            <Link
              className={buttonVariants({ variant: "light" })}
              href="/signup"
            >
              Join LinkCraft
            </Link>
          </div>
        }
        illustration={<ProductPreview />}
      />
      <main>
        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="Start here"
              title="Three ways in"
              description="Pick the place that matches what you want to do today. Your account works across all of them."
            />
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
                    <span className="go">
                      {a.cta} <Icons.arrow size={14} />
                    </span>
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
              title="Latest opportunities"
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
              description="Each row shows rates, availability and reviews from completed work, so you can scan quickly and open a full profile."
            />
            <div className="flist" style={{ marginTop: 40 }}>
              {topFreelancers.length === 0 && (
                <p className="mut">Freelancer profiles will appear here as people publish them.</p>
              )}
              {topFreelancers.map((f, i) => (
                <FreelancerRow key={f.slug} freelancer={f} index={i} />
              ))}
            </div>
            <p style={{ marginTop: 20 }}>
              <Link className="lnk" href="/freelancers">
                Browse all freelancers
              </Link>
            </p>
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <div className="band">
              <div>
                <h2>Hiring, team building and collaboration in one place</h2>
                <p>
                  Create a company page, post a role or a project, review
                  applicants and keep the conversation going without leaving
                  LinkCraft.
                </p>
              </div>
              <div className="acts">
                <Link
                  className={buttonVariants({ size: "lg" })}
                  href="/signup?role=company"
                >
                  Create a company page
                </Link>
                <Link
                  className={buttonVariants({ size: "lg", variant: "light" })}
                  href="/founders"
                >
                  How it works for founders
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="How it works"
              title={
                <>
                  Five steps from
                  <br />
                  sign-up to building
                </>
              }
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
            <p style={{ marginTop: 24 }}>
              <Link className="lnk" href="/how-it-works">
                See the journey for each role
              </Link>
            </p>
          </div>
        </section>

        <section className="sec alt">
          <div className="w">
            <SectionHeader
              eyebrow="Trust and community"
              title={
                <>
                  Built so people can
                  <br />
                  rely on what they see
                </>
              }
              description="Real testimonials and featured members will appear here once the first members have worked together. We would rather show nothing than invent it."
            />
            <div className="cols4" style={{ marginTop: 56 }}>
              {TRUST.map((t) => (
                <div className="f1" key={t.title}>
                  <Icon name={t.icon} />
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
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
