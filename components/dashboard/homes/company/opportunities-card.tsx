"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import type { ListingStatus, ListingView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { shortPlace } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Icons } from "@/components/icons"

import { TABLE_LIMIT } from "./load"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

const STATUS: Record<ListingStatus, { label: string; variant: BadgeProps["variant"] }> = {
  open: { label: "Open", variant: "success" },
  closed: { label: "Closed", variant: "secondary" },
  removed: { label: "Removed", variant: "destructive" },
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const subline = (l: ListingView) =>
  [
    capitalize(l.type),
    capitalize(l.mode),
    shortPlace(l),
    l.level === "any" ? "Any level" : capitalize(l.level),
  ]
    .filter(Boolean)
    .join(" · ")

const applicantsLabel = (l: ListingView) => {
  const n = l.applicantCount ?? 0
  return l.type === "project" ? `${n} proposal${n === 1 ? "" : "s"}` : String(n)
}

export interface OpportunitiesCardProps {
  listings: ListingView[]
  newByListing: Map<string, number>
  onClosed: (listing: ListingView) => void
}

export function OpportunitiesCard({ listings, newByListing, onClosed }: OpportunitiesCardProps) {
  const titleId = useId()
  const reasonId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState<ListingView | null>(null)
  const [reason, setReason] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (closing) dialog.current?.showModal()
  }, [closing])

  const reset = () => {
    setClosing(null)
    setReason("")
    setError(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!closing) return
    setBusy(true)
    setError(null)
    try {
      const closed = await api.listings.close(closing.id, reason.trim())
      onClosed(closed)
      dialog.current?.close()
      toast("Listing closed. Nobody can apply now.")
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const shown = listings.slice(0, TABLE_LIMIT)

  return (
    <section className="ch-card" aria-labelledby={titleId}>
      <div className="ch-head">
        <h2 className="ch-title" id={titleId}>
          Opportunities
        </h2>
        <Link className="ch-link" href="/dashboard/company/opportunities">
          Manage all
        </Link>
      </div>
      {shown.length ? (
        <div className="ch-tbox">
          <table className="ch-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Applicants</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((l) => {
                const fresh = newByListing.get(l.id) ?? 0
                const status = STATUS[l.status]
                return (
                  <tr key={l.id}>
                    <td>
                      <b className="ch-strong">{l.title}</b>
                      <span className="ch-sub">{subline(l)}</span>
                    </td>
                    <td>
                      <span className="ch-row">
                        {applicantsLabel(l)}
                        {fresh > 0 && <span className="ch-new">{fresh} new</span>}
                      </span>
                    </td>
                    <td>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td>
                      <span className="ch-row">
                        {l.status === "open" ? (
                          <>
                            <Link className="btn g sm" href={`/dashboard/company/opportunities?edit=${l.id}`}>
                              Edit
                            </Link>
                            <button type="button" className="btn g sm" onClick={() => setClosing(l)}>
                              Close
                            </button>
                          </>
                        ) : (
                          l.status === "closed" && (
                            <Link className="btn g sm" href={`/opportunities/${l.id}`}>
                              View
                            </Link>
                          )
                        )}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="briefcase" />
          <EmptyPlaceholder.Description>No opportunities yet. Post a job, project or collaboration to start receiving applicants.</EmptyPlaceholder.Description>
          <Link className="btn sm" href="/dashboard/company/post">
            Post opportunity
          </Link>
        </EmptyPlaceholder>
      )}
      <dialog ref={dialog} aria-labelledby={`${titleId}-close`} onClose={reset}>
        <form method="dialog">
          <button className="gx" aria-label="Cancel">
            <Icons.x size={18} />
          </button>
        </form>
        <h3 id={`${titleId}-close`}>Close {closing?.title}?</h3>
        <p className="ch-sub">Nobody can apply after this. Applicants keep their status.</p>
        <form onSubmit={submit}>
          <div className="fld">
            <Label htmlFor={reasonId}>Reason</Label>
            <Textarea
              id={reasonId}
              value={reason}
              maxLength={200}
              required
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          {error && (
            <p className="err" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn" disabled={busy || !reason.trim()}>
            {busy ? "Closing…" : "Close listing"}
          </button>
        </form>
      </dialog>
    </section>
  )
}
