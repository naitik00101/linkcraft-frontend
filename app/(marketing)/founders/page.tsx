import type { Metadata } from "next"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Hero } from "@/components/hero"
import { ThreadsVideo } from "@/components/threads-video"

export const metadata: Metadata = {
  title: "For founders and companies",
  description:
    "Founders and companies page: create a company page, post roles and projects, review applicants and find talent.",
}

export default function Page() {
  return (
    <>
      <Hero
        variant="video"
        pill={{ text: "For founders and companies", href: "#hire" }}
        title={
          <>
            Hire your team.
            <br />
            Build what matters.
          </>
        }
        actions={
          <Link
            className={buttonVariants() + " fade"}
            style={{ height: 44, padding: "0 20px", fontSize: 16 }}
            href="/signup?role=company"
          >
            Create your company page
          </Link>
        }
        illustration={
          <div className="illus">
            <div className="win">
              <div className="bar">
                <i />
                <i />
                <i />
                <span>linkcraft.app / company / dashboard</span>
              </div>
              <div className="wb">
                <aside className="sb">
                  <b>LinkCraft</b>
                  <a className="on">Dashboard</a>
                  <a>Company profile</a>
                  <a>Post opportunity</a>
                  <a>Applications</a>
                  <a>Find talent</a>
                  <a>Team</a>
                </aside>
                <div className="mn">
                  <div className="mt">
                    <div>
                      <h3>Northwind Labs</h3>
                      <small>Your hiring this week</small>
                    </div>
                    <span className="bd g">Verified</span>
                  </div>
                  <div className="sts">
                    <div>
                      <small>Open roles</small>
                      <b>3</b>
                    </div>
                    <div>
                      <small>Shortlisted</small>
                      <b>7</b>
                    </div>
                    <div>
                      <small>Active projects</small>
                      <b>2</b>
                    </div>
                    <div>
                      <small>Profile views</small>
                      <b>1.2k</b>
                    </div>
                  </div>
                  <div className="m">
                    <span className="ava ">AS</span>
                    <div className="mi">
                      <b>Aarav Sharma</b>
                      <small>Founding engineer · Pune · Applied today</small>
                    </div>
                    <span className="bd g">Shortlisted</span>
                    <span className="fit">Today</span>
                  </div>
                  <div className="m">
                    <span className="ava ">RD</span>
                    <div className="mi">
                      <b>Riya Das</b>
                      <small>Growth lead · Mumbai · Open to equity</small>
                    </div>
                    <span className="bd">Applied</span>
                    <span className="fit">Yesterday</span>
                  </div>
                  <div className="m">
                    <span className="ava ">KP</span>
                    <div className="mi">
                      <b>Kabir Patel</b>
                      <small>
                        Product designer · Remote · Portfolio attached
                      </small>
                    </div>
                    <span className="bd">Applied</span>
                    <span className="fit">2 days ago</span>
                  </div>
                  <div className="m">
                    <span className="ava ">MN</span>
                    <div className="mi">
                      <b>Meera Nair</b>
                      <small>Backend developer · Bengaluru · 4 yrs</small>
                    </div>
                    <span className="bd g">Shortlisted</span>
                    <span className="fit">3 days ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      />
      <main>
        <section className="sec" id="hire">
          <div className="w">
            <span className="eb">Hire</span>
            <div className="hd">
              <h2 className="h2">One place to run your hiring</h2>
              <p className="mut">
                Create a company page, publish what you need, and keep your team
                in the loop. Jobs, projects and collaborations all work the same
                way.
              </p>
            </div>
            <div className="bento">
              <div className="k">
                <div>
                  <h3>A company page people trust</h3>
                  <p className="mut">
                    Share your stage, what you build and who is on the team
                    before anyone applies.
                  </p>
                </div>
                <div className="mid" aria-hidden="true">
                  <div className="pf">
                    <span className="ava ">NL</span>
                    <div>
                      <b>Northwind Labs</b>
                      <small>Seed · Fintech · Pune</small>
                    </div>
                    <span className="bd g">Verified</span>
                  </div>
                  <div className="chips">
                    <span className="chip on">3 open roles</span>
                    <span className="chip">Remote friendly</span>
                    <span className="chip">8 members</span>
                  </div>
                </div>
              </div>
              <div className="k sp2">
                <div>
                  <h3>Post a role, a project or a collaboration</h3>
                  <p className="mut">
                    Pick the type, set the work mode and pay, and publish.
                    Visitors find it in search and can apply in one step.
                  </p>
                </div>
                <div className="fm mid" aria-hidden="true">
                  <div>
                    <div className="fl">Opportunity type</div>
                    <div className="chips">
                      <span className="chip on">Job</span>
                      <span className="chip">Project</span>
                      <span className="chip">Collaboration</span>
                    </div>
                  </div>
                  <div>
                    <div className="fl">Title</div>
                    <div className="fi2">Founding engineer</div>
                  </div>
                  <div className="two2">
                    <div>
                      <div className="fl">Work mode</div>
                      <div className="fi2">Hybrid · Pune</div>
                    </div>
                    <div>
                      <div className="fl">Pay</div>
                      <div className="fi2">Equity + salary</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      className="btn r"
                      style={{ height: "36px", fontSize: "14px" }}
                    >
                      Publish role
                    </span>
                  </div>
                </div>
              </div>
              <div className="k">
                <div>
                  <h3>Look for a co-founder</h3>
                  <p className="mut">
                    Post what you need and who you are looking for, then review
                    the people who reply.
                  </p>
                </div>
                <div className="mini" aria-hidden="true">
                  <div className="r">
                    <b style={{ fontWeight: "500" }}>Technical co-founder</b>
                    <span className="bd g">4 replies</span>
                  </div>
                  <div className="chips" style={{ margin: "0" }}>
                    <span className="chip on">Equity 15–25%</span>
                    <span className="chip">Fintech</span>
                    <span className="chip">Pune</span>
                  </div>
                </div>
              </div>
              <div className="k">
                <div>
                  <h3>Add your hiring team</h3>
                  <p className="mut">
                    Invite teammates to your organization and choose what each
                    person can do.
                  </p>
                </div>
                <div
                  className="mini"
                  aria-hidden="true"
                  style={{ gap: "12px" }}
                >
                  <div className="mem">
                    <span className="ava ">PM</span>
                    <span>Priya Menon</span>
                    <span className="bd g">Owner</span>
                  </div>
                  <div className="mem">
                    <span className="ava ">JT</span>
                    <span>Jay Trivedi</span>
                    <span className="bd">Hiring manager</span>
                  </div>
                  <div className="mem">
                    <span className="ava ">SB</span>
                    <span>Sana Bhat</span>
                    <span className="bd n">Viewer</span>
                  </div>
                </div>
              </div>
              <div className="k">
                <div>
                  <h3>See what is working</h3>
                  <p className="mut">
                    Track profile views and how quickly you reply to applicants.
                  </p>
                </div>
                <div className="mid" aria-hidden="true">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: "10px",
                    }}
                  >
                    <span className="mut" style={{ fontSize: "13px" }}>
                      Profile views, last 7 days
                    </span>
                    <b
                      style={{
                        fontFamily: "var(--fh)",
                        fontSize: "22px",
                        fontWeight: "600",
                      }}
                    >
                      1,204
                    </b>
                  </div>
                  <div className="bars">
                    <i style={{ height: "30%" }} />
                    <i style={{ height: "45%" }} />
                    <i style={{ height: "38%" }} />
                    <i style={{ height: "62%" }} />
                    <i style={{ height: "55%" }} />
                    <i style={{ height: "80%" }} />
                    <i style={{ height: "100%" }} />
                  </div>
                  <div
                    className="mut"
                    style={{ fontSize: "13px", marginTop: "10px" }}
                  >
                    {"Average first reply: "}
                    <b style={{ color: "var(--ink)", fontWeight: "500" }}>
                      3 hours
                    </b>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="sec s2p" id="applicants">
          <div className="w">
            <div className="ctr">
              <span className="eb">Applicants</span>
              <h2 className="h2" style={{ marginTop: "24px" }}>
                From first look to hired
              </h2>
              <p
                className="mut"
                style={{ margin: "16px auto 0", maxWidth: "520px" }}
              >
                Every applicant has a clear status. Review, shortlist, message
                and close the role without leaving the page.
              </p>
            </div>
            <div className="fr" style={{ marginTop: "56px" }}>
              <div className="fi">
                <div className="tb">
                  <button
                    role="tab"
                    aria-selected="true"
                    style={{ cursor: "default" }}
                  >
                    Founding engineer
                  </button>
                  <span>Sample data</span>
                  <span className="bd" style={{ marginLeft: "auto" }}>
                    Close role
                  </span>
                </div>
                <div className="kb" aria-hidden="true">
                  <div className="kc">
                    <h4>
                      {"Applied "}
                      <span>2</span>
                    </h4>
                    <div className="kcard">
                      <div className="top">
                        <span className="ava ">RD</span>
                        <div>
                          <b>Riya Das</b>
                          <small>Growth · Mumbai</small>
                        </div>
                      </div>
                    </div>
                    <div className="kcard">
                      <div className="top">
                        <span className="ava ">KP</span>
                        <div>
                          <b>Kabir Patel</b>
                          <small>Design · Remote</small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="kc">
                    <h4>
                      {"Shortlisted "}
                      <span>2</span>
                    </h4>
                    <div className="kcard">
                      <div className="top">
                        <span className="ava ">AS</span>
                        <div>
                          <b>Aarav Sharma</b>
                          <small>Engineer · Pune</small>
                        </div>
                      </div>
                      <span className="bd g" style={{ width: "fit-content" }}>
                        Interview Friday
                      </span>
                    </div>
                    <div className="kcard">
                      <div className="top">
                        <span className="ava ">MN</span>
                        <div>
                          <b>Meera Nair</b>
                          <small>Backend · Bengaluru</small>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="kc">
                    <h4>
                      {"In conversation "}
                      <span>1</span>
                    </h4>
                    <div className="kcard">
                      <div className="top">
                        <span className="ava ">TS</span>
                        <div>
                          <b>Tara Singh</b>
                          <small>Engineer · Delhi</small>
                        </div>
                      </div>
                      <span className="mut" style={{ fontSize: "12px" }}>
                        “Happy to start next month.”
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="cols3">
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
                <h3>Clear statuses</h3>
                <p>
                  Applied, shortlisted, confirmed or rejected, so nobody wonders
                  where they stand.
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
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <h3>Message in place</h3>
                <p>
                  Reply to a candidate from the same screen, with the full
                  history beside you.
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
                  <rect width="18" height="11" x="3" y="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <h3>Close when filled</h3>
                <p>
                  Close the listing and applicants are told, so your inbox stays
                  calm.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="sec" id="talent">
          <div className="w">
            <div className="pg">
              <div className="pgl">
                <div>
                  <span className="eb">Talent</span>
                  <h2 className="h2" style={{ margin: "24px 0 20px" }}>
                    Find talent first
                  </h2>
                  <p className="mut" style={{ maxWidth: "380px" }}>
                    Search by skill, service or name. Check portfolio,
                    experience and availability, then message or invite them to
                    a project.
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
                      Ratings come from completed work only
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
                      Verified profiles are clearly marked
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
                      Find talent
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
                      <span className="chip on">Available now</span>
                      <span className="chip">Verified</span>
                      <span className="chip">Under ₹60k</span>
                    </div>
                  </div>
                  <div className="tcs" aria-hidden="true">
                    <div className="tcd">
                      <div className="top">
                        <span className="ava ">KP</span>
                        <div>
                          <b>Kabir Patel</b>
                          <small>Product designer</small>
                        </div>
                      </div>
                      <div className="rt">
                        <em>★</em>
                        {" 4.9 · 18 reviews"}
                      </div>
                      <div className="chips">
                        <span className="chip">Figma</span>
                        <span className="chip">UX research</span>
                      </div>
                      <div className="pv">
                        <i />
                        <i />
                        <i />
                      </div>
                      <span className="bd g" style={{ width: "fit-content" }}>
                        Available now
                      </span>
                    </div>
                    <div className="tcd">
                      <div className="top">
                        <span className="ava ">NJ</span>
                        <div>
                          <b>Nisha Joshi</b>
                          <small>Brand and web designer</small>
                        </div>
                      </div>
                      <div className="rt">
                        <em>★</em>
                        {" 4.8 · 9 reviews"}
                      </div>
                      <div className="chips">
                        <span className="chip">Branding</span>
                        <span className="chip">Webflow</span>
                      </div>
                      <div className="pv">
                        <i />
                        <i />
                        <i />
                      </div>
                      <span className="bd g" style={{ width: "fit-content" }}>
                        Available now
                      </span>
                    </div>
                    <div className="tcd">
                      <div className="top">
                        <span className="ava ">OA</span>
                        <div>
                          <b>Omar Ali</b>
                          <small>UI designer</small>
                        </div>
                      </div>
                      <div className="rt">No reviews yet</div>
                      <div className="chips">
                        <span className="chip">Mobile</span>
                        <span className="chip">Design systems</span>
                      </div>
                      <div className="pv">
                        <i />
                        <i />
                      </div>
                      <span className="bd " style={{ width: "fit-content" }}>
                        From 1 Jan
                      </span>
                    </div>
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
                Hire people you can check
              </h2>
              <p className="mut">
                Profiles, reviews and reports are built so you can tell who is
                real.
              </p>
            </div>
            <div className="cols4" style={{ marginTop: "56px" }}>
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
                <h3>Verified organizations</h3>
                <p>
                  Companies and people earn a badge after review. Everyone else
                  is labeled clearly.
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
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
                <h3>Honest ratings</h3>
                <p>
                  Reviews appear only after a completed engagement. Nothing is
                  made up.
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
                <h3>You choose who reaches you</h3>
                <p>
                  Decide who can see your company page and who can message you.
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
                  <circle cx="12" cy="12" r="10" />
                  <path d="m4.9 4.9 14.2 14.2" />
                </svg>
                <h3>Block and report</h3>
                <p>
                  Stop unwanted contact and flag anything that looks wrong for
                  review.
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
                Founder questions
              </h2>
            </div>
            <div className="faq">
              <details name="faq" open>
                <summary>What can my company post?</summary>
                <p>
                  Jobs, freelance projects and collaboration posts. Each one
                  shows its type, work mode and pay, so applicants know the
                  terms before they apply.
                </p>
              </details>
              <details name="faq">
                <summary>Can my team share one company account?</summary>
                <p>
                  Yes. Invite teammates to your organization and set what each
                  person can do. You can also be a founder and a freelancer with
                  the same login.
                </p>
              </details>
              <details name="faq">
                <summary>How do I find a co-founder?</summary>
                <p>
                  Post a collaboration describing who you need, search talent
                  directly, and message the people who fit. Smart match
                  suggestions are planned for after launch.
                </p>
              </details>
              <details name="faq">
                <summary>How do I know a profile is real?</summary>
                <p>
                  Verified badges are shown only after review, and ratings come
                  from completed work. You can also report or block any profile.
                </p>
              </details>
            </div>
          </div>
        </section>
        <section style={{ padding: "32px 0 0" }}>
          <div className="w">
            <div className="ctab">
              <ThreadsVideo preload="metadata" />
              <h2 className="h2">Your next hire starts with a connection</h2>
              <Link href="/signup?role=company" className="btn r">
                Create your company page
              </Link>
            </div>
            <p className="note">
              Names and figures on this page are sample content for
              illustration.
            </p>
          </div>
        </section>
      </main>
    </>
  )
}
