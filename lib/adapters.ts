/**
 * Maps API views to the display types the existing UI components expect, so components stay unaware of the API shape.
 *
 * Who uses it: public pages in app/(marketing) (after serverGet), the listing components
 * (explore, event and freelancer lists, after usePaged) and some dashboard views (trustLabel).
 *
 * Data flow:
 *   API → ListingView / EventView / ProfileView (lowercase enums, ISO dates, raw counts)
 *   → toOpportunity / toEventItem / toFreelancer → Opportunity / EventItem / Freelancer (labels, split dates, fallbacks)
 *   → cards and detail pages print the fields as they are, with no formatting logic of their own
 *
 * Why: the UI types in types/index.ts came first. Keeping every label and fallback here means an API change
 * touches one file, and every card uses the same wording ("Remote", "Not disclosed", "On request" ...).
 */

import type {
  EventView,
  ListingView,
  ProfileView,
  StaffRoleView,
  TrustState as ApiTrust,
} from "@linkcraft/contracts"

import type {
  EventItem,
  Freelancer,
  Opportunity,
  TrustState,
  WorkMode,
} from "@/types"

import { siteConfig } from "@/config/site"
import { fullPlace, shortPlace } from "@/lib/utils"

// 3-day threshold used to flag open listings as "Closing soon" on cards.
const SOON_MS = 3 * 86_400_000

const TRUST: Record<ApiTrust, TrustState> = {
  verified: "Verified",
  pending: "Pending review",
  unverified: "Unverified",
}
const MODE: Record<ListingView["mode"], WorkMode> = {
  remote: "Remote",
  hybrid: "Hybrid",
  "on-site": "On-site",
}
const LEVEL: Record<ListingView["level"], Opportunity["exp"]> = {
  entry: "Entry",
  mid: "Mid",
  senior: "Senior",
  any: "Any",
}
const TYPE: Record<ListingView["type"], Opportunity["type"]> = {
  job: "Job",
  project: "Project",
  collaboration: "Collaboration",
}

export const trustLabel = (state: ApiTrust): TrustState => TRUST[state]

/** Calendar parts of a timestamp in the site's time zone, the same on the server and in every browser. */
function dateParts(iso: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: siteConfig.timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).formatToParts(new Date(iso))
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? ""
  return {
    dow: get("weekday"),
    day: Number(get("day")),
    mon: get("month"),
    year: Number(get("year")),
    time: `${get("hour")}:${get("minute")} ${get("dayPeriod").toLowerCase()} ${siteConfig.timeZoneLabel}`,
  }
}

// Converts an ISO timestamp into a compact "D Mon" string for deadline badges.
export const shortDate = (iso: string): string => {
  const { day, mon } = dateParts(iso)
  return `${day} ${mon}`
}

/** "D Mon YYYY" for detail pages. */
export const longDate = (iso: string): string => `${shortDate(iso)} ${dateParts(iso).year}`

/** Whether people can apply now. Past the deadline the API refuses, even though the listing itself is still "open". */
export const listingOpen = (l: Pick<ListingView, "status" | "deadline">): boolean =>
  l.status === "open" && !(l.deadline && new Date(l.deadline).getTime() < Date.now())

// Maps a backend listing view into the Opportunity card/detail shape with human-readable fallbacks.
export function toOpportunity(l: ListingView): Opportunity {
  const timeLeft = l.deadline ? new Date(l.deadline).getTime() - Date.now() : Infinity
  return {
    id: l.id,
    orgSlug: l.org.slug,
    type: TYPE[l.type],
    title: l.title,
    org: l.org.name,
    loc: shortPlace(l) || (l.mode === "remote" ? "Remote" : "Location not set"),
    place: fullPlace(l) || (l.mode === "remote" ? "Remote" : "Location not set"),
    mode: MODE[l.mode],
    exp: LEVEL[l.level],
    cat: l.category,
    pay: l.pay || "Not disclosed",
    status: !listingOpen(l) ? "Closed" : timeLeft < SOON_MS ? "Closing soon" : "Open",
  }
}

export function crewCounts(e: Pick<EventView, "staffRoles">): { hired: number; open: number } {
  return e.staffRoles.reduce(
    (acc, r) => ({ hired: acc.hired + r.filled, open: acc.open + Math.max(r.slots - r.filled, 0) }),
    { hired: 0, open: 0 }
  )
}

/** Places in a role that people can apply for now. The API refuses cancelled and started events and late applications. */
export function openPlaces(e: Pick<EventView, "status" | "startsAt">, r: StaffRoleView): number {
  const now = Date.now()
  const closed = e.status !== "published" || new Date(e.startsAt).getTime() < now
  const late = r.deadline !== null && new Date(r.deadline).getTime() < now
  return closed || late ? 0 : Math.max(r.slots - r.filled, 0)
}

// Maps a backend event view into an EventItem, splitting startsAt into calendar fields and counting open paid places.
export function toEventItem(e: EventView): EventItem {
  const left = e.staffRoles.reduce((sum, r) => sum + openPlaces(e, r), 0)
  // console.debug("[adapters] toEventItem", { id: e.id, left, staffRoles: e.staffRoles.length })
  return {
    id: e.id,
    orgSlug: e.org.slug,
    slug: e.slug,
    title: e.title,
    org: e.org.name,
    city: shortPlace(e) || (e.mode === "remote" ? "Online" : "Location to be announced"),
    place:
      [e.venue, fullPlace(e)].filter(Boolean).join(", ") ||
      (e.mode === "remote" ? "Online" : "Location to be announced"),
    venue: e.venue,
    startsAt: e.startsAt,
    ...dateParts(e.startsAt),
    cat: e.category,
    mode: e.mode === "remote" ? "Remote" : "On-site",
    cap: e.capacity,
    left,
    status:
      e.status === "cancelled"
        ? "Cancelled"
        : left > 0
          ? "Hiring"
          : crewCounts(e).open > 0 || new Date(e.startsAt).getTime() < Date.now()
            ? "Applications closed"
            : "Fully staffed",
    staff: e.staffRoles.map((r) => ({
      id: r.id,
      role: r.role,
      n: openPlaces(e, r),
      pay: r.pay || "Pay on request",
      deadline: r.deadline ? shortDate(r.deadline) : "event day",
    })),
    work: [],
    about: e.about,
    sched: e.schedule,
  }
}

// Maps a public freelancer profile into the Freelancer card/detail shape with default availability and rate text.
export function toFreelancer(p: ProfileView): Freelancer {
  // console.debug("[adapters] toFreelancer", { id: p.id, trust: p.trust })
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    head: p.headline,
    cat: p.category,
    avail: p.availability || "Available",
    rating: null,
    n: 0,
    v: TRUST[p.trust],
    skills: p.skills,
    rate: p.rate || "On request",
    city: shortPlace(p) || "Location not set",
    place: fullPlace(p) || "Location not set",
    yrs: p.yearsExperience,
    about: p.about,
    services: p.services,
    projects: p.projects,
    exp: p.experience,
    reviews: [],
  }
}
