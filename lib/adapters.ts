/**
 * Maps API views to the display types the existing UI components expect, so components stay unaware of the API shape.
 */

import type {
  EventView,
  ListingView,
  ProfileView,
  TrustState as ApiTrust,
} from "@linkcraft/contracts"

import type {
  EventItem,
  Freelancer,
  Opportunity,
  TrustState,
  WorkMode,
} from "@/types"

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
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

export const shortDate = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function toOpportunity(l: ListingView): Opportunity {
  const closingSoon =
    l.deadline !== null && new Date(l.deadline).getTime() - Date.now() < SOON_MS
  return {
    id: l.id,
    orgSlug: l.org.slug,
    type: TYPE[l.type],
    title: l.title,
    org: l.org.name,
    loc: l.city || "Remote",
    mode: MODE[l.mode],
    exp: LEVEL[l.level],
    cat: l.category,
    pay: l.pay || "Not disclosed",
    status: l.status !== "open" ? "Closed" : closingSoon ? "Closing soon" : "Open",
  }
}

export function toEventItem(e: EventView): EventItem {
  const d = new Date(e.startsAt)
  const left = Math.max(e.capacity - e.registeredCount, 0)
  return {
    id: e.id,
    orgSlug: e.org.slug,
    slug: e.slug,
    title: e.title,
    org: e.org.name,
    city: e.city || "Online",
    venue: e.venue,
    day: d.getDate(),
    year: d.getFullYear(),
    mon: MONTHS[d.getMonth()],
    dow: DAYS[d.getDay()],
    time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
    cat: e.category,
    mode: e.mode === "remote" ? "Remote" : "On-site",
    cap: e.capacity,
    left,
    status: left === 0 ? "Waitlist" : "Registration open",
    staff: e.staffRoles.map((r) => ({
      id: r.id,
      role: r.role,
      n: Math.max(r.slots - r.filled, 0),
      pay: r.pay || "Unpaid",
      deadline: r.deadline ? shortDate(r.deadline) : "event day",
    })),
    work: [],
    about: e.about,
    sched: e.schedule,
  }
}

export function toFreelancer(p: ProfileView): Freelancer {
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
    city: p.city,
    yrs: p.yearsExperience,
    about: p.about,
    services: p.services,
    projects: p.projects,
    exp: p.experience,
    reviews: [],
  }
}
