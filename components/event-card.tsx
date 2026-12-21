/**
 * Public event summary card used on the events directory and organizer profile pages.
 */

import Image from "next/image"
import Link from "next/link"

import type { EventItem } from "@/types"
import { coverAt, seatsLabel } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Icons } from "@/components/icons"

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

const STATUS_BADGE = {
  "Registration open": <Badge variant="success">Registration open</Badge>,
  Waitlist: <Badge variant="warning">Waitlist</Badge>,
  Full: <Badge variant="destructive">Full</Badge>,
} as const

interface EventCardProps {
  event: EventItem
  index?: number
  /** Which tab the card is shown in. Staff and partner callouts only appear in their own tab. */
  tab?: EventTab
}

// Renders an event card with gradient cover, date badge, optional staff/partner callout, and registration CTA.
export function EventCard({
  event: ev,
  index = 0,
  tab = "upcoming",
}: EventCardProps) {
  const [from, to] = coverAt(index)
  const href = `/events/${ev.slug}`

  return (
    <article className="ev">
      <div
        className="cv"
        style={{ "--a": from, "--b": to } as React.CSSProperties}
      >
        {/* Decorative cover; the gradient behind it shows while it loads. */}
        <Image
          src={eventCover(ev.cat, index)}
          alt=""
          fill
          sizes="(min-width: 900px) 300px, 100vw"
          priority={index < 3}
        />
        <div className="dtb">
          <small>{ev.mon}</small>
          {ev.day}
        </div>
      </div>
      <div className="bdy">
        <div className="inf">
          <div className="lhd">
            <h3>
              <Link href={href}>{ev.title}</Link>
            </h3>
            <Badge variant="event">Event</Badge>
            <Badge variant="secondary">{ev.cat}</Badge>
            {STATUS_BADGE[ev.status]}
          </div>
          <div className="meta">
            <span>by {ev.org}</span>
            <span>
              <Icons.pin size={14} />
              {ev.city}
            </span>
            <span>
              <Icons.clock size={14} />
              {ev.dow}, {ev.day} {ev.mon}
            </span>
          </div>
          {tab === "staff" && ev.staff.length > 0 && (
            <div className="stf">
              <Icons.users size={14} />{" "}
              <b>{ev.staff.reduce((s, x) => s + x.n, 0)} staff needed</b>:{" "}
              {ev.staff.map((x) => x.role.toLowerCase()).join(", ")}. Apply by{" "}
              {ev.staff[0].deadline}.
            </div>
          )}
          {tab === "work" && ev.work.length > 0 && (
            <div className="stf">
              <Icons.link size={14} /> <b>Seeking:</b>{" "}
              {ev.work.map((x) => x.who.toLowerCase()).join(", ")}.
            </div>
          )}
        </div>
        <div className="ft2">
          <span className="mut seats">{seatsLabel(ev)}</span>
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
