"use client"

import * as React from "react"
import type { EventView, RegistrationView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { initials } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/components/auth/auth-provider"
import { RegistrationForm } from "@/components/forms/registration-form"
import { Icons } from "@/components/icons"
import { Mark, toneFor } from "@/components/kit"

type Seat = Pick<RegistrationView, "id" | "status" | "waitlistPosition">

export function EventSeat({ event }: { event: EventView }) {
  const { status, user } = useAuth()
  const [seat, setSeat] = React.useState<Seat | null>(null)
  const [taken, setTaken] = React.useState(event.registeredCount)
  const [loading, setLoading] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const left = Math.max(event.capacity - taken, 0)
  const full = left === 0
  const closed = event.status === "cancelled" || new Date(event.startsAt).getTime() < Date.now()

  React.useEffect(() => {
    if (status === "loading") return
    if (status !== "authenticated" || closed) {
      setLoading(false)
      return
    }
    let live = true
    api.events
      .myRegistrations()
      .then((rows) => {
        if (live) setSeat(rows.find((r) => r.event.id === event.id) ?? null)
      })
      .catch((e) => live && toast(errorMessage(e)))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [status, closed, event.id])

  const register = async () => {
    if (!user || busy) return
    setBusy(true)
    try {
      const row = await api.events.register(event.id, { name: user.name, email: user.email })
      setSeat(row)
      if (row.status === "registered") setTaken((n) => n + 1)
    } catch (e) {
      toast(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const cancel = async () => {
    if (!seat || busy) return
    const waiting = seat.status === "waitlist"
    if (!window.confirm(waiting ? "Leave the waitlist?" : "Cancel your seat? Someone on the waitlist may take it.")) return
    setBusy(true)
    try {
      await api.events.cancelRegistration(event.id, seat.id)
      setSeat({ ...seat, status: "cancelled", waitlistPosition: null })
      if (!waiting) setTaken((n) => Math.max(n - 1, 0))
      toast(waiting ? "You left the waitlist" : "Your seat is cancelled")
    } catch (e) {
      toast(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const body = () => {
    if (event.status === "cancelled") {
      return <p className="pb-mut">This event was cancelled by {event.org.name}. Registration is closed.</p>
    }
    if (closed) return <p className="pb-mut">This event has started. Registration is closed.</p>
    if (loading || status === "loading") return <Skeleton className="pb-skel" />
    if (status !== "authenticated" || !user) {
      return (
        <RegistrationForm
          eventId={event.id}
          organizer={event.org.name}
          action={full ? "Join the waitlist" : "Register"}
        />
      )
    }
    if (seat?.status === "registered") {
      return (
        <div className="pb-state" role="status">
          <p className="pb-line">
            <Icons.check size={18} />
            <span>
              <b>You are registered.</b> Your ticket is in Events, in every role you use.
            </span>
          </p>
          <Button variant="light" disabled={busy} onClick={cancel}>
            {busy ? "Cancelling…" : "Cancel my seat"}
          </Button>
        </div>
      )
    }
    if (seat?.status === "waitlist") {
      return (
        <div className="pb-state" role="status">
          <p className="pb-line">
            <Icons.clock size={18} />
            <span>
              <b>
                You are on the waitlist{seat.waitlistPosition ? ` at #${seat.waitlistPosition}` : ""}.
              </b>{" "}
              When a seat opens, you get it without doing anything.
            </span>
          </p>
          <Button variant="light" disabled={busy} onClick={cancel}>
            {busy ? "Leaving…" : "Leave the waitlist"}
          </Button>
        </div>
      )
    }
    return (
      <div className="pb-state">
        {seat?.status === "cancelled" && (
          <p className="pb-mut">You cancelled your registration. You can register again.</p>
        )}
        {full ? (
          <p className="pb-mut">
            All seats are taken. Join the waitlist and you move in automatically, in order, when a seat opens.
          </p>
        ) : (
          <div className="pb-me">
            <Mark text={initials(user.name)} tone={toneFor(user.name)} size="sm" />
            <span>
              <b>{user.name}</b>
              <span className="pb-mut">Signed in, so no form to fill</span>
            </span>
          </div>
        )}
        <Button size="lg" block disabled={busy} onClick={register}>
          <Icons.ticket size={16} />
          {busy ? "Sending…" : full ? "Join the waitlist" : "Register"}
        </Button>
      </div>
    )
  }

  return (
    <section className="pb-card" aria-labelledby="pb-seat-h">
      <h2 id="pb-seat-h" className="pb-cht">
        Your seat
      </h2>
      <div className="pb-seats">
        <div className="pb-row pb-between">
          <b>
            {taken} of {event.capacity} seats taken
          </b>
          <span className="pb-mut">{full ? "Waitlist open" : `${left} ${left === 1 ? "seat" : "seats"} left`}</span>
        </div>
        <progress className="pb-bar" value={Math.min(taken, event.capacity)} max={event.capacity} aria-hidden="true" />
      </div>
      {body()}
    </section>
  )
}
