/**
 * Public marketing home page, laid out section-for-section like the LinkCraft visual handoff:
 *
 *   1. Hero            headline, two CTAs, photo collage
 *   2. Audience cards  Events · Freelancers · Founders (overlap the hero)
 *   3. Featured        tabbed compact cards (All / Jobs / Projects / Events)
 *   4. Top freelancers three talent cards
 *   5. Founders band   navy banner with the office-tower photo
 *   6. How it works    five steps joined by arrows
 *
 * Server component. Data flow: three public API calls in parallel (serverGet → /api/listings,
 * /api/events, /api/freelancers) → adapters turn API views into card props → sections render.
 * A failed call returns null, so each section falls back to its empty state instead of crashing.
 */

import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import type { EventView, ListingView, Paged, ProfileView } from "@linkcraft/contracts"

import { siteConfig } from "@/config/site"
import { toEventItem, toFreelancer, toOpportunity } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { buildMetadata, websiteJsonLd } from "@/lib/seo"
import { buttonVariants } from "@/components/ui/button"
import { FeaturedTabs } from "@/components/featured-tabs"
import { FreelancerCard } from "@/components/freelancer-card"
import { Icon, Icons, type IconName } from "@/components/icons"
import { JsonLd } from "@/components/seo/json-ld"

/** Entry points under the hero; each links to its discovery page. */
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
    icon: "laptop",
    title: "Freelancers",
    text: "Hire talent or offer your professional services.",
    cta: "Find freelancers",
    href: "/freelancers",
  },
  {
    icon: "users",
    title: "Founders",
    text: "Find team, co-founders and collaboration opportunities.",
    cta: "For founders",
    href: "/founders",
  },
]

/** The five-step journey; these really are a sequence, so they are drawn with connecting arrows. */
const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "userplus", title: "Create Account", text: "Sign up and choose your role." },
  { icon: "idcard", title: "Build Profile", text: "Showcase your skills or business." },
  { icon: "search", title: "Discover Opportunities", text: "Find jobs, projects and events." },
  { icon: "users", title: "Connect & Collaborate", text: "Talk, hire or join the right team." },
  { icon: "send", title: "Build What Matters", text: "Turn opportunities into success." },
]

// ISR cache window (seconds) so featured listings, events, and freelancers stay fresh without per-request SSR.
export const revalidate = 60

export const metadata: Metadata = buildMetadata({
  title: `${siteConfig.name}: where connections become opportunities`,
  description: siteConfig.description,
  path: "/",
  absolute: true,
})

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
      <JsonLd data={websiteJsonLd()} />
      <section className="hero2">
        <div className="w">
          <div>
            <span className="eyebrow fade">
              Connect <i /> Create <i /> Grow
            </span>
            <h1 className="fade">
              Where Connections <br />
              Become <em>Opportunities.</em>
            </h1>
            <p className="sub fade">
              Discover events, find top freelancers, connect with founders and
              build something meaningful with LinkCraft.
            </p>
            <div className="acts fade">
              <Link className={buttonVariants({ size: "lg" })} href="/explore">
                Explore Opportunities
                <Icons.arrow size={18} />
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "light" })}
                href="/signup"
              >
                Join LinkCraft
              </Link>
            </div>
          </div>

          {/* Decorative photo collage (stock photography, not platform users). */}
          <div className="hero2-media" aria-hidden="true">
            <div className="hero2-blob" />
            <div className="hero2-pt a">
              <Image
                src="/people-portrait-main.jpg"
                alt=""
                width={720}
                height={900}
                sizes="(min-width: 960px) 300px, 50vw"
                priority
              />
            </div>
            <div className="hero2-pt b">
              <Image src="/people-portrait-left.jpg" alt="" width={400} height={600} sizes="180px" />
            </div>
            <div className="hero2-pt c">
              <Image src="/people-portrait-right.jpg" alt="" width={400} height={600} sizes="160px" />
            </div>
            <span className="hero2-chip a">
              <Icons.calendar size={24} />
            </span>
            <span className="hero2-chip b">
              <Icons.users size={24} />
            </span>
          </div>
        </div>
      </section>

      <main id="main">
        <section className="sec">
          <div className="w">
            <div className="aud">
              {AUDIENCES.map((a) => (
                <Link key={a.title} className="k" href={a.href}>
                  <span className="tp">
                    <Icon name={a.icon} size={24} />
                  </span>
                  <div>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                  </div>
                  <span className="go">
                    <Icons.arrow size={16} />
                    <span className="sr-only">{a.cta}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <FeaturedTabs
              opportunities={(listings?.items ?? []).slice(0, 12).map(toOpportunity)}
              events={(events?.items ?? []).slice(0, 4).map(toEventItem)}
            />
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <div className="row-head">
              <h2>Top Freelancers</h2>
              <Link className="lnk" href="/freelancers">
                View All <Icons.arrow size={15} />
              </Link>
            </div>
            <div className="talgrid">
              {topFreelancers.length === 0 && (
                <p className="mut">Freelancer profiles will appear here as people publish them.</p>
              )}
              {topFreelancers.map((f, i) => (
                <FreelancerCard key={f.slug} freelancer={f} index={i} />
              ))}
            </div>
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <div className="band">
              <Image
                className="band-img"
                src="/brand-office-tower.jpg"
                alt=""
                width={600}
                height={800}
                sizes="420px"
              />
              <div>
                <h2>For Companies &amp; Founders</h2>
                <p>Hire talent, build your team and grow your ideas faster with LinkCraft.</p>
              </div>
              <div className="acts">
                <Link className={buttonVariants({ size: "lg" })} href="/signup?role=company">
                  Get Started
                  <Icons.arrow size={18} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="sec s2p">
          <div className="w">
            <div className="row-head">
              <h2>How LinkCraft Works</h2>
              <Link className="lnk" href="/how-it-works">
                Learn more <Icons.arrow size={15} />
              </Link>
            </div>
            <div className="steps5">
              {STEPS.map((s) => (
                <div key={s.title}>
                  <span className="n">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
