"use client"

import Link from "next/link"
import type { ApplicationView, EventView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { fmtDate } from "@/lib/dashboard-live/common"
import { Badge } from "@/components/ui/badge"
import { Avatar } from "@/components/ui/avatar"
import { ActionButton } from "@/components/dashboard/action-button"

const LATEST = 5

interface CrewCardProps {
  events: EventView[]
  /** Everyone waiting for a decision, newest first. The card lists the latest few and counts the rest per role. */
  applicants: ApplicationView[]
  onChanged: () => void
}

export function CrewCard({ events, applicants, onChanged }: CrewCardProps) {
  const newByRole = new Map<string, number>()
  for (const a of applicants) {
    if (a.target.roleId)
      newByRole.set(a.target.roleId, (newByRole.get(a.target.roleId) ?? 0) + 1)
  }
  const roles = events.flatMap((e) =>
    e.staffRoles.map((r) => ({ ...r, event: e.title }))
  )
  const title =
    events.length === 1
      ? `Crew · ${events[0].title}`
      : "Crew"

  const move = (a: ApplicationView, status: "shortlisted" | "rejected") => async () => {
    await api.applications.setStatus(a.id, status)
    onChanged()
    return status === "shortlisted"
      ? `${a.applicant.name} shortlisted`
      : `${a.applicant.name} rejected`
  }

  return (
    <section className="dp" aria-labelledby="oh-crew-title">
      <div className="dph">
        <h3 id="oh-crew-title">{title}</h3>
        <Link className="lnk" href="/dashboard/organizer/staff">
          Edit roles
        </Link>
      </div>
      {roles.length === 0 && applicants.length === 0 ? (
        <p className="dpb mut">
          No crew roles yet. Add staff roles when you create an event.
        </p>
      ) : (
        <div className="oh-list">
          {roles.map((r) => {
            const fresh = newByRole.get(r.id) ?? 0
            return (
              <div className="m" key={r.id}>
                <div className="mi">
                  <b>{r.role}</b>
                  <small>
                    {r.filled} of {r.slots} filled · {r.pay || "Pay on request"}
                    {r.deadline ? ` · apply by ${fmtDate(r.deadline)}` : ""}
                    {events.length > 1 ? ` · ${r.event}` : ""}
                  </small>
                </div>
                {r.filled >= r.slots ? (
                  <Badge variant="success">Filled</Badge>
                ) : (
                  fresh > 0 && <Badge>{fresh} new</Badge>
                )}
              </div>
            )
          })}
          {applicants.slice(0, LATEST).map((a) => (
            <div className="m" key={a.id}>
              <Avatar name={a.applicant.name} />
              <div className="mi">
                <b>{a.applicant.name}</b>
                <small>
                  Applied for {a.target.roleName ?? a.target.title}
                </small>
              </div>
              <span className="oh-acts">
                <ActionButton
                  action={{
                    label: "Shortlist",
                    variant: "light",
                    run: move(a, "shortlisted"),
                  }}
                />
                <ActionButton
                  action={{
                    label: "Reject",
                    variant: "light",
                    confirm: `Reject ${a.applicant.name}?`,
                    run: move(a, "rejected"),
                  }}
                />
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
