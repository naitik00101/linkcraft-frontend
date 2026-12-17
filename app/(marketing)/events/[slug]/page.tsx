/**
 * Public event detail page with registration form and staffing roles, cached for 60s.
 */

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { EventView } from "@linkcraft/contracts"

import { toEventItem } from "@/lib/adapters"
import { serverGet } from "@/lib/api/server"
import { coverAt, seatsLabel } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { RegistrationForm } from "@/components/forms/registration-form"
import { ApplyButton } from "@/components/apply-button"
import { GateButton } from "@/components/gate-provider"
import { Hero } from "@/components/hero"
import { Icons } from "@/components/icons"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 60

// Shared by metadata and page; null means the event does not exist.
async function find(slug: string) {
  const view = await serverGet<EventView>(`/events/${slug}`)
  return view ? toEventItem(view) : null
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const ev = await find((await params).slug)
  if (!ev) return {}
  return {
    title: `${ev.title} in ${ev.city}`,
    description: `${ev.title} by ${ev.org}, ${ev.day} ${ev.mon} ${ev.year} in ${ev.city}. Schedule, venue, registration and staffing roles.`,
  }
}

const STATUS_VARIANT = {
  "Registration open": "success",
  Waitlist: "warning",
  Full: "destructive",
} as const

export default async function EventPage({ params }: PageProps) {
  const ev = await find((await params).slug)
  if (!ev) notFound()
  const [a, b] = coverAt(ev.title.length)
  const pct = Math.round(((ev.cap - ev.left) * 100) / ev.cap)
  const eligibility = "Open to everyone aged 18 and over."
  const action = ev.status === "Waitlist" ? "Join the waitlist" : "Register"

  return (
    <>
      <Hero variant="nav" />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          <div className="crumb">
            <Link href="/events">Events</Link> / {ev.title}
          </div>
          <div className="dl">
            <div>
              <div className="pc" style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    height: 150,
                    background: `linear-gradient(135deg,${a},${b})`,
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "repeating-linear-gradient(-45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 12px)",
                    }}
                  />
                </div>
                <div style={{ padding: "24px 26px" }}>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      flexWrap: "wrap",
                      marginBottom: 10,
                    }}
                  >
                    <Badge variant="event">Event</Badge>
                    <Badge variant="secondary">{ev.cat}</Badge>
                    <Badge variant="secondary">{ev.mode}</Badge>
                  </div>
                  <h1
                    style={{
                      fontSize: 30,
                      margin: "0 0 6px",
                      textAlign: "left",
                    }}
                  >
                    {ev.title}
                  </h1>
                  <p className="mut">
                    Organized by{" "}
                    <Link href={`/organizers/${ev.orgSlug}`}>{ev.org}</Link>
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
                      <Icons.calendar size={14} /> {ev.dow}, {ev.day} {ev.mon} {ev.year}
                    </span>
                    <span>
                      <Icons.clock size={14} /> {ev.time}
                    </span>
                    <span>
                      <Icons.pin size={14} /> {ev.venue}, {ev.city}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pc">
                <h2>About this event</h2>
                <p>{ev.about}</p>
              </div>

              <div className="pc">
                <h2>Schedule</h2>
                <div className="sch">
                  {ev.sched.map((s) => (
                    <div key={s.time}>
                      <b>{s.time}</b>
                      <span>{s.what}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pc">
                <h2>Venue and organizer</h2>
                <p>
                  <b style={{ fontWeight: 500 }}>{ev.venue}</b>, {ev.city}.
                </p>
                <p style={{ marginTop: 8 }}>
                  Organizer: {ev.org}. Eligibility: {eligibility}
                </p>
              </div>

              {ev.staff.length > 0 && (
                <div className="pc">
                  <h2>Work at this event</h2>
                  <p className="mut" style={{ marginBottom: 6 }}>
                    {ev.org} is hiring event staff.
                  </p>
                  {ev.staff.map((r) => (
                    <div className="role" key={r.role}>
                      <div>
                        <b>{r.role}</b>
                        <small>
                          {r.n} needed · {r.pay}
                        </small>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <small>Apply by {r.deadline}</small>
                        <div style={{ marginTop: 6 }}>
                          <ApplyButton
                            target={{ eventId: ev.id, roleId: r.id }}
                            label="Apply"
                            gateMessage="Log in to apply for this role"
                            title={`Apply: ${r.role} at ${ev.title}`}
                            disabled={r.n === 0}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="flow">
                    <span>Applied</span>
                    <i>›</i>
                    <span>Shortlisted</span>
                    <i>›</i>
                    <span>Confirmed</span>
                    <i>or</i>
                    <span>Rejected</span>
                  </div>
                </div>
              )}

              {ev.work.length > 0 && (
                <div className="pc">
                  <h2>Work with the organizer</h2>
                  {ev.work.map((w) => (
                    <div className="role" key={w.who}>
                      <div>
                        <b>{w.who}</b>
                        <small>{w.desc}</small>
                      </div>
                      <GateButton
                        size="sm"
                        variant="light"
                        message="Log in to get in touch"
                      >
                        Get in touch
                      </GateButton>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside className="side">
              <div className="pc">
                <h2 style={{ fontSize: 17 }}>
                  {ev.status === "Waitlist"
                    ? "Join the waitlist"
                    : "Registration"}
                </h2>
                <div className="meta2">
                  <div>
                    <span>Status</span>
                    <Badge variant={STATUS_VARIANT[ev.status]}>
                      {ev.status}
                    </Badge>
                  </div>
                  <div>
                    <span>Capacity</span>
                    <b style={{ fontWeight: 500 }}>{ev.cap}</b>
                  </div>
                </div>
                <div className="seatbar">
                  <i style={{ width: `${pct}%` }} />
                </div>
                <p className="mut" style={{ fontSize: 13, marginBottom: 14 }}>
                  {seatsLabel(ev)}
                </p>
                {ev.status === "Full" ? (
                  <>
                    <p className="mut" style={{ margin: "10px 0" }}>
                      This event is full. Registration is closed.
                    </p>
                    <button className="btn r" disabled>
                      Full
                    </button>
                  </>
                ) : (
                  <RegistrationForm eventId={ev.id} organizer={ev.org} action={action} />
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
