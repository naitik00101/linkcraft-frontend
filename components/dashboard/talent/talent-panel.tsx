"use client"

import * as React from "react"
import Link from "next/link"
import type { ListingView, ProfileView } from "@linkcraft/contracts"

import { listingOpen } from "@/lib/adapters"
import { ApiError, errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { toast } from "@/hooks/use-toast"
import { fullPlace, initials } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Icon } from "@/components/icons"
import { Mark, MetaLine, PortfolioCover, SkillChips, toneFor } from "@/components/kit"

export interface TalentPanelProps {
  person: ProfileView
  listings: ListingView[] | null
  listingsError: string | null
  onRetryListings: () => void
  invitedListingIds: Set<string>
  onInvited: (listingId: string) => void
  saved: boolean
  savePending: boolean
  onToggleSave: () => void
  initialListingId: string | null
}

export function TalentPanel({
  person,
  listings,
  listingsError,
  onRetryListings,
  invitedListingIds,
  onInvited,
  saved,
  savePending,
  onToggleSave,
  initialListingId,
}: TalentPanelProps) {
  const open = React.useMemo(
    () => (listings ?? []).filter(listingOpen),
    [listings]
  )
  const preset = open.some((l) => l.id === initialListingId)
  const [inviting, setInviting] = React.useState(preset)
  const [listingId, setListingId] = React.useState(
    preset && initialListingId ? initialListingId : ""
  )
  const [note, setNote] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [conflict, setConflict] = React.useState<string | null>(null)

  const chosen = listingId || open[0]?.id || ""
  const first = person.name.split(" ")[0]
  const invitedTitles = open
    .filter((l) => invitedListingIds.has(l.id))
    .map((l) => l.title)
  const meta = [
    fullPlace(person),
    person.availability,
    person.yearsExperience ? `${person.yearsExperience} years` : "",
    person.rate ? `Rate: ${person.rate}` : "",
  ]

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!chosen || pending) return
    setPending(true)
    setConflict(null)
    try {
      await api.invites.send({
        listingId: chosen,
        freelancerSlug: person.slug,
        note: note.trim(),
      })
      onInvited(chosen)
      setInviting(false)
      setNote("")
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setConflict(chosen)
        onInvited(chosen)
      } else if (!isReportedGlobally(error)) {
        toast(errorMessage(error))
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="tl-panel" aria-labelledby="tl-panel-name">
      <div className="tl-panel-top">
        <div className="tl-who">
          <span className="k-mark-wrap tl-ava">
            <Mark text={initials(person.name)} tone={toneFor(person.name)} size="xl" />
            {person.availability === "Available now" && <span className="k-live" />}
          </span>
          <div className="tl-who-text">
            <h2 id="tl-panel-name">{person.name}</h2>
            <p>{person.headline}</p>
            <MetaLine items={meta} />
          </div>
          <Button
            variant="light"
            size="sm"
            aria-pressed={saved}
            disabled={savePending}
            onClick={onToggleSave}
          >
            <Icon name="bookmark" size={16} />
            {saved ? "Saved" : "Save"}
          </Button>
        </div>
        <SkillChips skills={person.skills} />
        <div className="tl-acts">
          <Button
            aria-expanded={inviting}
            aria-controls="tl-invite"
            disabled={!open.length}
            onClick={() => setInviting((v) => !v)}
          >
            <Icon name="send" size={16} />
            Invite to project
            <span className="tl-new">New</span>
          </Button>
          <Link className="btn l" href={`/freelancers/${person.slug}`}>
            View full profile
          </Link>
        </div>
        {inviting && open.length > 0 && (
          <form id="tl-invite" className="tl-invite" onSubmit={submit}>
            <label className="tl-lb" htmlFor="tl-listing">
              Project
            </label>
            <select
              id="tl-listing"
              className="in"
              value={chosen}
              onChange={(e) => {
                setListingId(e.target.value)
                setConflict(null)
              }}
            >
              {open.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
            <label className="tl-lb" htmlFor="tl-note">
              Note (optional)
            </label>
            <Textarea
              id="tl-note"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            {conflict === chosen && (
              <p className="tl-warn" role="status">
                Already invited
              </p>
            )}
            <div className="tl-acts">
              <Button
                type="submit"
                disabled={pending || invitedListingIds.has(chosen)}
              >
                {invitedListingIds.has(chosen)
                  ? "Invited"
                  : pending
                    ? "Sending…"
                    : "Send invite"}
              </Button>
              <Button variant="ghost" onClick={() => setInviting(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
        {invitedTitles.length > 0 && (
          <p className="tl-sent" role="status">
            <Icon name="check" size={16} />
            <span>
              Invite sent for {invitedTitles.join(", ")}. When {first} replies,
              it shows up in Applicants as a proposal.
            </span>
          </p>
        )}
        {listingsError ? (
          <p className="tl-tip" role="alert">
            <Icon name="flag" size={16} />
            <span>
              Couldn’t load your projects. {listingsError}{" "}
              <button type="button" className="tl-link" onClick={onRetryListings}>
                Try again
              </button>
            </span>
          </p>
        ) : listings && !open.length ? (
          <p className="tl-tip">
            <Icon name="link" size={16} />
            <span>
              To invite someone you need an open project. Post one in{" "}
              <Link href="/dashboard/company/opportunities">Opportunities</Link>,
              then come back and invite {first} in one click.
            </span>
          </p>
        ) : (
          <p className="tl-tip">
            <Icon name="link" size={16} />
            <span>
              Today: post a project, the freelancer sends a proposal, and you
              message inside it. “Invite to project” makes that one click.
            </span>
          </p>
        )}
      </div>
      <div className="tl-panel-body">
        {person.projects.length > 0 && (
          <div className="tl-block">
            <span className="tl-eyebrow">Portfolio</span>
            <div className="tl-work">
              {person.projects.map((p, i) => (
                <div key={`${i}-${p.title}`} className="tl-work-item">
                  <PortfolioCover title={p.title} image={p.image} />
                  <b>{p.title}</b>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="tl-cols">
          {person.services.length > 0 && (
            <div className="tl-block">
              <span className="tl-eyebrow">Services</span>
              {person.services.map((s, i) => (
                <div key={`${i}-${s.title}`} className="tl-svc">
                  <span className="k-tile k-tile-sm k-soft-purple">
                    <Icon name="layers" size={16} />
                  </span>
                  <span className="tl-line">
                    <b>{s.title}</b>
                    <span>{[s.price, s.time].filter(Boolean).join(" · ")}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
          {person.experience.length > 0 && (
            <div className="tl-block">
              <span className="tl-eyebrow">Experience</span>
              {person.experience.map((e, i) => (
                <span key={`${i}-${e.role}`} className="tl-line">
                  <b>{[e.role, e.org].filter(Boolean).join(", ")}</b>
                  <span>{e.when}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        {!person.projects.length &&
          !person.services.length &&
          !person.experience.length && (
            <p className="tl-muted">
              {first} hasn’t added portfolio work, services or experience yet.
            </p>
          )}
      </div>
    </section>
  )
}
