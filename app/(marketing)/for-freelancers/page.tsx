import type { Metadata } from "next"
import Link from "next/link"

import { buildMetadata } from "@/lib/seo"
import { buttonVariants } from "@/components/ui/button"
import { Hero } from "@/components/hero"
import { ThreadsVideo } from "@/components/threads-video"

export const metadata: Metadata = buildMetadata({
  title: "For freelancers",
  description:
    "Freelancer page: build a portfolio profile, list your services, find projects, send proposals and collect reviews.",
  path: "/for-freelancers",
})

export default function Page() {
  return (
    <>
      <Hero
        variant="video"
        pill={{ text: "For freelancers", href: "#profile" }}
        title={
          <>
            Show your work.
            <br />
            Win the project.
          </>
        }
        actions={
          <Link
            className={buttonVariants() + " fade"}
            style={{ height: 44, padding: "0 20px", fontSize: 16 }}
            href="/signup?role=freelancer"
          >
            Create your freelancer profile
          </Link>
        }
        illustration={
          <div className="illus">
            <div className="win">
              <div className="bar">
                <i />
                <i />
                <i />
                <span>linkcraft.app / freelancer / dashboard</span>
              </div>
              <div className="wb">
                <aside className="sb">
                  <b>LinkCraft</b>
                  <a className="on">Dashboard</a>
                  <a>Profile</a>
                  <a>My services</a>
                  <a>Projects</a>
                  <a>Proposals</a>
                  <a>Reviews</a>
                </aside>
                <div className="mn">
                  <div className="mt">
                    <div>
                      <h3>Ananya Desai</h3>
                      <small>Your work this week</small>
                    </div>
                    <span className="bd g">Verified</span>
                  </div>
                  <div className="sts">
                    <div>
                      <small>Active projects</small>
                      <b>2</b>
                    </div>
                    <div>
                      <small>Proposals sent</small>
                      <b>5</b>
                    </div>
                    <div>
                      <small>New inquiries</small>
                      <b>3</b>
                    </div>
                    <div>
                      <small>Reviews</small>
                      <b>18</b>
                    </div>
                  </div>
                  <div className="m">
                    <span className="ava ">NL</span>
                    <div className="mi">
                      <b>Northwind Labs</b>
                      <small>Dashboard UI · MVP design</small>
                    </div>
                    <span className="bd g">New inquiry</span>
                    <span className="fit">Today</span>
                  </div>
                  <div className="m">
                    <span className="ava ">CL</span>
                    <div className="mi">
                      <b>Cartly</b>
                      <small>Landing page copy and design</small>
                    </div>
                    <span className="bd">Proposal sent</span>
                    <span className="fit">Yesterday</span>
                  </div>
                  <div className="m">
                    <span className="ava ">KL</span>
                    <div className="mi">
                      <b>Kiran Labs</b>
                      <small>Brand refresh</small>
                    </div>
                    <span className="bd">In progress</span>
                    <span className="fit">2 days ago</span>
                  </div>
                  <div className="m">
                    <span className="ava ">PW</span>
                    <div className="mi">
                      <b>Pixelwave</b>
                      <small>Mobile app UI</small>
                    </div>
                    <span className="bd">In progress</span>
                    <span className="fit">Last week</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      />
      <main>
        <section className="sec" id="profile">
          <div className="w">
            <span className="eb">Profile</span>
            <div className="hd">
              <h2 className="h2">A profile that sells your work</h2>
              <p className="mut">
                Put your portfolio, services and availability in one place, so
                clients can see what you do and what it costs before they write
                to you.
              </p>
            </div>
            <div className="bento">
              <div className="k sp2">
                <div>
                  <h3>Portfolio and skills</h3>
                  <p className="mut">
                    Show the projects you are proud of and the skills behind
                    them.
                  </p>
                </div>
                <div
                  className="mid"
                  aria-hidden="true"
                  style={{ display: "grid", gap: "14px" }}
                >
                  <div className="pf">
                    <span className="ava ">AD</span>
                    <div>
                      <b>Ananya Desai</b>
                      <small>Product designer · Pune</small>
                    </div>
                    <span className="bd g">Verified</span>
                  </div>
                  <div className="chips" style={{ margin: "0" }}>
                    <span className="chip on">Figma</span>
                    <span className="chip">UX research</span>
                    <span className="chip">Design systems</span>
                    <span className="chip">Webflow</span>
                  </div>
                  <div className="tiles">
                    <i
                      style={{
                        background: "linear-gradient(135deg,#dbeafe,#bcd7fb)",
                      }}
                    />
                    <i
                      style={{
                        background: "linear-gradient(135deg,#e6e9ff,#c9d3fb)",
                      }}
                    />
                    <i
                      style={{
                        background: "linear-gradient(135deg,#d6f0f9,#b3e0f2)",
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="k">
                <div>
                  <h3>List your services</h3>
                  <p className="mut">
                    Say what you offer, what it costs and how long it takes.
                  </p>
                </div>
                <div className="mid" aria-hidden="true">
                  <div className="svc">
                    <div>
                      <b>Landing page design</b>
                      <small>5 days</small>
                    </div>
                    <span className="pz2">From ₹15,000</span>
                  </div>
                  <div className="svc">
                    <div>
                      <b>Design system starter</b>
                      <small>2 weeks</small>
                    </div>
                    <span className="pz2">From ₹30,000</span>
                  </div>
                </div>
              </div>
              <div className="k">
                <div>
                  <h3>Say when you are free</h3>
                  <p className="mut">
                    Switch availability on and clients know when you can start.
                  </p>
                </div>
                <div
                  className="mid"
                  aria-hidden="true"
                  style={{ display: "grid", gap: "4px" }}
                >
                  <div className="tg">
                    <span>Open to new projects</span>
                    <span className="sw on" />
                  </div>
                  <div className="tg">
                    <span>Show availability on profile</span>
                    <span className="sw on" />
                  </div>
                  <div
                    className="mut"
                    style={{ fontSize: "13px", marginTop: "10px" }}
                  >
                    {"Next slot: "}
                    <b style={{ color: "var(--ink)", fontWeight: "500" }}>
                      from 1 Jan
                    </b>
                  </div>
                </div>
              </div>
              <div className="k sp2">
                <div>
                  <h3>Reviews from real projects</h3>
                  <p className="mut">
                    A review can only be left after a project is completed, so
                    what clients see is earned.
                  </p>
                </div>
                <div className="rv mid" aria-hidden="true">
                  <div className="big">
                    <em>★</em>
                    <b>4.9</b>
                    <span className="mut">18 reviews</span>
                  </div>
                  <div className="rq">
                    <div className="top">
                      <span className="ava ">PM</span>
                      <div>
                        <b style={{ fontWeight: "500" }}>Priya Menon</b>
                        <div className="mut" style={{ fontSize: "12px" }}>
                          Northwind Labs
                        </div>
                      </div>
                      <span className="bd g" style={{ marginLeft: "auto" }}>
                        Completed project
                      </span>
                    </div>
                    Clear scope, quick turnaround and easy to work with.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="sec s2p" id="projects">
          <div className="w">
            <div className="pg">
              <div className="pgl">
                <div>
                  <span className="eb">Work</span>
                  <h2 className="h2" style={{ margin: "24px 0 20px" }}>
                    Find your next project
                  </h2>
                  <p className="mut" style={{ maxWidth: "380px" }}>
                    Search by skill, filter by work mode and budget, and apply
                    with your profile. Every listing shows the terms up front.
                  </p>
                  <div className="ticks">
                    <div>
                      <svg
                        className="ic"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <path d="m9 11 3 3L22 4" />
                      </svg>
                      Browse without logging in
                    </div>
                    <div>
                      <svg
                        className="ic"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <path d="m9 11 3 3L22 4" />
                      </svg>
                      Sign in only when you apply
                    </div>
                  </div>
                </div>
              </div>
              <div className="fr">
                <div className="fi">
                  <div className="tb">
                    <button
                      role="tab"
                      aria-selected="true"
                      style={{ cursor: "default" }}
                    >
                      Projects
                    </button>
                    <span>Sample data</span>
                  </div>
                  <div className="srch2">
                    <div className="srch">
                      <svg
                        className="ic"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      Product design, remote
                    </div>
                    <div className="chips">
                      <span className="chip on">Remote</span>
                      <span className="chip">₹30k+</span>
                      <span className="chip">Verified clients</span>
                    </div>
                  </div>
                  <div className="lst" aria-hidden="true">
                    <div className="lc">
                      <div className="top">
                        <span className="bd">Project</span>
                        <span className="bd g">Open</span>
                      </div>
                      <b>MVP dashboard UI</b>
                      <small>Northwind Labs · Remote</small>
                      <div className="meta">
                        <span>₹40,000–60,000</span>
                        <span className="btn r">Apply</span>
                      </div>
                    </div>
                    <div className="lc">
                      <div className="top">
                        <span className="bd">Project</span>
                        <span className="bd g">Open</span>
                      </div>
                      <b>Brand refresh for a climate startup</b>
                      <small>Kiran Labs · Hybrid, Pune</small>
                      <div className="meta">
                        <span>₹25,000–35,000</span>
                        <span className="btn r">Apply</span>
                      </div>
                    </div>
                    <div className="lc">
                      <div className="top">
                        <span className="bd">Project</span>
                        <span className="bd g">Closing soon</span>
                      </div>
                      <b>Landing page and pitch deck</b>
                      <small>Cartly · Remote</small>
                      <div className="meta">
                        <span>₹18,000</span>
                        <span className="btn r">Apply</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="sec s2p" id="proposals">
          <div className="w">
            <div className="ctr">
              <span className="eb">Proposals</span>
              <h2 className="h2" style={{ marginTop: "24px" }}>
                From inquiry to review
              </h2>
              <p
                className="mut"
                style={{ margin: "16px auto 0", maxWidth: "520px" }}
              >
                Clients message you, you send a proposal, and the project moves
                forward step by step.
              </p>
            </div>
            <div
              className="fr"
              style={{ margin: "56px auto 0", maxWidth: "760px" }}
            >
              <div className="fi">
                <div className="tb">
                  <button
                    role="tab"
                    aria-selected="true"
                    style={{ cursor: "default" }}
                  >
                    MVP dashboard UI
                  </button>
                  <span>Sample data</span>
                </div>
                <div className="tl" aria-hidden="true">
                  <div className="s">
                    <span className="n d">✓</span>
                    <div>
                      <b>Inquiry received</b>
                      <small>Northwind Labs asked about dashboard design</small>
                    </div>
                    <span className="bd g">Done</span>
                  </div>
                  <div className="s">
                    <span className="n d">✓</span>
                    <div>
                      <b>Proposal sent</b>
                      <small>₹45,000 · 3 weeks · 2 revision rounds</small>
                    </div>
                    <span className="bd g">Accepted</span>
                  </div>
                  <div className="s">
                    <span className="n ">3</span>
                    <div>
                      <b>Deliver the project</b>
                      <small>Week 2 of 3</small>
                      <div className="prg">
                        <i style={{ width: "60%" }} />
                      </div>
                    </div>
                    <span className="bd">In progress</span>
                  </div>
                  <div className="s">
                    <span className="n ">4</span>
                    <div>
                      <b>Collect a review</b>
                      <small>
                        Asked once the client marks the project complete
                      </small>
                    </div>
                    <span
                      className="bd"
                      style={{ background: "#eef1f6", color: "#475569" }}
                    >
                      Waiting
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="sec s2p" id="trust">
          <div className="w">
            <div style={{ maxWidth: "560px" }}>
              <span className="eb">Trust</span>
              <h2 className="h2" style={{ margin: "24px 0 16px" }}>
                Earn trust the honest way
              </h2>
              <p className="mut">
                Clients can rely on what they see, and you stay in control of
                who contacts you.
              </p>
            </div>
            <div className="cols3" style={{ marginTop: "56px" }}>
              <div className="f1">
                <svg
                  className="ic"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
                <h3>Reviews are earned</h3>
                <p>
                  Ratings come only from completed projects. No reviews are
                  bought or invented.
                </p>
              </div>
              <div className="f1">
                <svg
                  className="ic"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <h3>Verified is clearly marked</h3>
                <p>
                  A badge appears only after review, and unverified profiles are
                  labeled as such.
                </p>
              </div>
              <div className="f1">
                <svg
                  className="ic"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <h3>You set the limits</h3>
                <p>
                  Choose who can message you or invite you to a project, and
                  block or report anyone.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="sec s2p" id="faq">
          <div className="w">
            <div className="ctr">
              <span className="eb">FAQ</span>
              <h2 className="h2" style={{ marginTop: "24px" }}>
                Freelancer questions
              </h2>
            </div>
            <div className="faq">
              <details name="faq" open>
                <summary>What goes on my profile?</summary>
                <p>
                  Your skills, portfolio, services, experience and availability.
                  Clients can read reviews from completed projects too.
                </p>
              </details>
              <details name="faq">
                <summary>How do clients find me?</summary>
                <p>
                  They search by skill or service, or invite you to a project.
                  You can also browse listings and send a proposal yourself.
                </p>
              </details>
              <details name="faq">
                <summary>Does LinkCraft handle payments?</summary>
                <p>
                  Not at launch. Milestones and payments are planned for a later
                  phase, so agree the scope, timeline and price with your client
                  in the proposal.
                </p>
              </details>
              <details name="faq">
                <summary>Can I also hire people?</summary>
                <p>
                  Yes. One account can hold several roles, such as freelancer
                  and founder, and you switch between them in one click.
                </p>
              </details>
            </div>
          </div>
        </section>
        <section style={{ padding: "32px 0 0" }}>
          <div className="w">
            <div className="ctab">
              <ThreadsVideo preload="metadata" />
              <h2 className="h2">Your next project starts with a connection</h2>
              <Link href="/signup?role=freelancer" className="btn r">
                Create your freelancer profile
              </Link>
            </div>
            <p className="note">
              Names, prices and figures on this page are sample content for
              illustration.
            </p>
          </div>
        </section>
      </main>
    </>
  )
}
