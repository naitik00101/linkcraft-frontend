import type { EventView } from "@linkcraft/contracts"

import { crewCounts, openPlaces } from "@/lib/adapters"
import { Icons } from "@/components/icons"

export function EventCrew({ event }: { event: EventView }) {
  const { hired, open: free } = crewCounts(event)
  const open = event.staffRoles.reduce((sum, r) => sum + openPlaces(event, r), 0)
  const started = new Date(event.startsAt).getTime() < Date.now()
  const note =
    event.status === "cancelled"
      ? `This event was cancelled by ${event.org.name}. Crew applications are closed.`
      : started
        ? "This event has started. Crew applications are closed."
        : open === 0
          ? free === 0
            ? "Every paid role is filled."
            : "The apply-by date for the open roles has passed."
          : `${open} paid ${open === 1 ? "place is" : "places are"} open. Pick a role and apply.`

  return (
    <section className="pb-card" aria-labelledby="pb-crew-h">
      <h2 id="pb-crew-h" className="pb-cht">
        Crew needed
      </h2>
      <div className="pb-crewbar">
        <div className="pb-row pb-between">
          <b>
            {hired} of {event.capacity} hired
          </b>
          <span className="pb-mut">
            {event.staffRoles.length} {event.staffRoles.length === 1 ? "role" : "roles"}
          </span>
        </div>
        <progress className="pb-bar" value={Math.min(hired, event.capacity)} max={event.capacity} aria-hidden="true" />
      </div>
      <p className="pb-line">
        <Icons.userplus size={18} />
        <span>{note}</span>
      </p>
    </section>
  )
}
