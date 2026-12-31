import Link from "next/link"
import type { EventView } from "@linkcraft/contracts"

import { crewCounts } from "@/lib/adapters"
import { fmtDate } from "@/lib/dashboard-live/common"
import { EventPoster } from "@/components/kit"

export function NextEventCard({ event }: { event: EventView | null }) {
  if (!event) {
    return (
      <section className="dp oh-next" aria-label="Crew for your next event">
        <div className="dph">
          <h3>Crew for your next event</h3>
        </div>
        <p className="dpb mut">Publish an upcoming event to track the crew you have hired for it here.</p>
      </section>
    )
  }

  const { hired, open } = crewCounts(event)

  return (
    <section className="dp oh-next" aria-labelledby="oh-next-title">
      <EventPoster startsAt={event.startsAt} title={event.title} wide />
      <div className="dph">
        <h3 id="oh-next-title">Crew for your next event</h3>
        <span className="mut oh-sub">
          {event.title} · {fmtDate(event.startsAt)}
        </span>
      </div>
      <div className="dpb">
        <div className="oh-next-row">
          <b>
            {hired} of {event.capacity} hired
          </b>
          <span className="mut">{open} open</span>
        </div>
        <progress className="oh-bar" value={hired} max={event.capacity || 1} aria-label="Crew hired" />
        <ul className="oh-roles">
          {event.staffRoles.map((r) => (
            <li key={r.id}>
              <span>{r.role}</span>
              <span className="mut">
                {r.filled}/{r.slots} · {r.pay || "Pay on request"}
              </span>
            </li>
          ))}
        </ul>
        <Link className="lnk" href="/dashboard/organizer/staff">
          Review applicants
        </Link>
      </div>
    </section>
  )
}
