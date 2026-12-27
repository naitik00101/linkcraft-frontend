"use client"

import * as React from "react"
import type { EventView } from "@linkcraft/contracts"

import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { fmtDate } from "@/lib/dashboard-live/common"
import { toast } from "@/hooks/use-toast"
import { Icons } from "@/components/icons"
import { EventPoster } from "@/components/kit"

interface SeatsCardProps {
  event: EventView | null
  waiting: number
  onSaved: () => void
}

export function SeatsCard({ event, waiting, onSaved }: SeatsCardProps) {
  const [pending, setPending] = React.useState<number | null>(null)
  const [moved, setMoved] = React.useState<string | null>(null)

  if (!event) {
    return (
      <section className="dp oh-seats" aria-label="Seats and waitlist">
        <div className="dph">
          <h3>Seats and waitlist</h3>
        </div>
        <p className="dpb mut">
          Publish an upcoming event to track its seats and waitlist here.
        </p>
      </section>
    )
  }

  const cap = pending ?? event.capacity
  const taken = Math.min(event.registeredCount, event.capacity)
  const options = [event.capacity, event.capacity + 10, event.capacity + 20]

  const save = async (next: number) => {
    if (next === event.capacity || pending !== null) return
    setPending(next)
    setMoved(null)
    try {
      const updated = await api.events.update(event.id, { capacity: next })
      const count = Math.max(0, updated.registeredCount - event.registeredCount)
      const left = Math.max(0, waiting - count)
      setMoved(
        `${count} ${count === 1 ? "person" : "people"} moved from the waitlist into seats. ${
          left ? `${left} still waiting.` : "The waitlist is empty."
        }`
      )
      onSaved()
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    } finally {
      setPending(null)
    }
  }

  return (
    <section className="dp oh-seats" aria-labelledby="oh-seats-title">
      <EventPoster startsAt={event.startsAt} title={event.title} wide />
      <div className="dph">
        <h3 id="oh-seats-title">Seats and waitlist</h3>
        <span className="mut oh-sub">
          {event.title} · {fmtDate(event.startsAt)}
        </span>
      </div>
      <div className="dpb">
        <div className="oh-seats-row">
          <b>
            {taken} of {event.capacity} seats taken
          </b>
          <span className="mut">{waiting} waiting</span>
        </div>
        <progress
          className="oh-bar"
          value={taken}
          max={event.capacity || 1}
          aria-label="Seats taken"
        />
        <fieldset className="oh-cap" disabled={pending !== null}>
          <legend className="oh-cap-label">Seats</legend>
          <div className="oh-seg">
            {options.map((n) => (
              <label key={n} className="oh-seg-opt">
                <input
                  type="radio"
                  name={`oh-cap-${event.id}`}
                  value={n}
                  checked={cap === n}
                  onChange={() => save(n)}
                />
                <span>{n}</span>
              </label>
            ))}
          </div>
          <p className="mut oh-cap-note">
            Raise the seats and the first people on the waitlist move in
            automatically, in order.
          </p>
        </fieldset>
        {moved && (
          <p className="oh-moved" role="status">
            <Icons.check size={15} />
            <span>{moved}</span>
          </p>
        )}
      </div>
    </section>
  )
}
