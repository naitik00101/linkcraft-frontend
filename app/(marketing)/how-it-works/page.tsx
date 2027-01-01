import type { Metadata } from "next"

import { buildMetadata } from "@/lib/seo"
import { CtaBanner } from "@/components/cta-banner"
import { Hero } from "@/components/hero"
import { Icon, type IconName } from "@/components/icons"
import { SectionHeader } from "@/components/section-header"

export const metadata: Metadata = buildMetadata({
  title: "How it works",
  description:
    "How LinkCraft works: create an account, build a profile, discover opportunities, connect and collaborate. Journeys for members, freelancers, companies and organizers.",
  path: "/how-it-works",
})

const STEPS = [
  ["Create an account", "One account, one or more roles."],
  ["Build your profile", "Skills, portfolio, company page or event details."],
  ["Discover", "Search and filter jobs, projects, events and people."],
  ["Connect", "Apply, register, send proposals or message."],
  ["Build", "Work together and collect honest reviews."],
]

const JOURNEYS = [
  {
    title: "Member",
    steps: [
      "Sign up and verify your email",
      "Complete your profile",
      "Explore jobs, projects and events",
      "Save or apply",
      "Track the status of each application",
      "Connect with people you meet",
    ],
  },
  {
    title: "Freelancer",
    steps: [
      "Create your portfolio",
      "Publish a service",
      "Receive an inquiry",
      "Submit a proposal",
      "Deliver the project",
      "Collect a review",
    ],
  },
  {
    title: "Company or founder",
    steps: [
      "Create your organization",
      "Publish a job, project or collaboration",
      "Review applicants",
      "Shortlist",
      "Message candidates",
      "Close the role",
    ],
  },
  {
    title: "Event organizer",
    steps: [
      "Create an event",
      "Add paid roles and how many people you need",
      "Review applicants",
      "Hire your crew",
      "Track who is hired for each role",
    ],
  },
]

const LATER: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "lock",
    title: "Payments and milestones",
    text: "Agree payment between you and your client for now. Milestones and payments inside LinkCraft are planned for a later phase.",
  },
  {
    icon: "users",
    title: "Automatic matching",
    text: "Search and filters come first. Suggestions and co-founder matching are future ideas, added only if members want them.",
  },
  {
    icon: "msg",
    title: "Video meetings",
    text: "Messages and notifications are included. Video calls are planned for later.",
  },
]

export default function HowItWorksPage() {
  return (
    <>
      <Hero
        title="How LinkCraft works"
        description="Create an account, build a profile, discover, connect and build."
      />
      <main id="main">
        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="The path"
              title="Five steps, one account"
              description="You can hold several roles on one account, such as freelancer and founder, and switch between them."
            />
            <div className="steps5">
              {STEPS.map(([t, d], i) => (
                <div key={t}>
                  <div className="n">{i + 1}</div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec alt">
          <div className="w">
            <SectionHeader
              eyebrow="Journeys"
              title="What each role does"
              description="Every role has its own workspace, so you only see the tools you need."
            />
            <div className="jr" style={{ marginTop: 48 }}>
              {JOURNEYS.map((j) => (
                <div className="k" key={j.title}>
                  <h3 style={{ fontSize: 19 }}>{j.title}</h3>
                  <ol>
                    {j.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="w">
            <SectionHeader
              eyebrow="Good to know"
              title="What LinkCraft does not do yet"
              description="We would rather be clear than promise too much."
            />
            <div className="cols3">
              {LATER.map((l) => (
                <div className="f1" key={l.title}>
                  <Icon name={l.icon} />
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaBanner
          title="Ready to start?"
          action={{ label: "Join LinkCraft", href: "/signup" }}
        />
      </main>
    </>
  )
}
