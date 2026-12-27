import Link from "next/link"

import type { EventItem } from "@/types"
import { seatsLabel } from "@/lib/utils"
import { EventPoster, MetaLine } from "@/components/kit"
import { Button, buttonVariants } from "@/components/ui/button"

export type EventTab = "upcoming" | "staff" | "work"

/**
 * Cover photo per event category (events have no uploaded image yet, so the handoff's photo
 * cards use a category-appropriate stock photo from /public). Unknown categories rotate by index.
 */
const COVER_BY_CATEGORY: Record<string, string> = {
  Conference: "/events-conference.jpg",
  "Pitch night": "/events-pitch-night.jpg",
  Meetup: "/events-networking.jpg",
  Workshop: "/events-meetup.jpg",
  Networking: "/events-networking.jpg",
  Hiring: "/events-meetup.jpg",
  Community: "/events-community.jpg",
}
const COVERS = Object.values(COVER_BY_CATEGORY)
/** Cover photo for an event; shared by the card and the event detail page so both match. */
export const eventCover = (category: string, index: number) =>
  COVER_BY_CATEGORY[category] ?? COVERS[index % COVERS.length]

interface EventCardProps {
  event: EventItem
  index?: number
  tab?: EventTab
}

export function EventCard({ event: ev, tab = "upcoming" }: EventCardProps) {
  const href = `/events/${ev.slug}`
  const staff = ev.staff.reduce((s, x) => s + x.n, 0)

  return (
    <article className="k-person k-linked">
      <EventPoster
        startsAt={`${ev.mon} ${ev.day}, ${ev.year}`}
        title={ev.title}
        label={ev.cat}
      />
      <div className="k-person-body">
        <div className="k-person-text">
          <h3 className="k-person-name">
            <Link href={href} className="k-stretch">
              {ev.title}
            </Link>
          </h3>
          <p className="k-person-headline">by {ev.org}</p>
          <MetaLine
            items={[
              `${ev.dow}, ${ev.day} ${ev.mon}`,
              ev.city,
              ev.status === "Registration open" ? seatsLabel(ev) : ev.status,
            ]}
          />
        </div>
        {tab === "staff" && staff > 0 && (
          <p className="pp-note">
            {staff} staff needed:{" "}
            {ev.staff.map((x) => x.role.toLowerCase()).join(", ")}. Apply by{" "}
            {ev.staff[0].deadline}.
          </p>
        )}
        {tab === "work" && ev.work.length > 0 && (
          <p className="pp-note">
            Seeking: {ev.work.map((x) => x.who.toLowerCase()).join(", ")}.
          </p>
        )}
        <div className="k-actions k-raise">
          {ev.status === "Full" ? (
            <Button size="sm" disabled>
              Full
            </Button>
          ) : (
            <Link className={buttonVariants({ size: "sm" })} href={href}>
              {ev.status === "Waitlist" ? "Join waitlist" : "Register"}
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
