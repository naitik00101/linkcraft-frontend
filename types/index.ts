/**
 * Frontend view-model types used by pages and cards; lib/adapters.ts converts API shapes into these.
 */

export interface NavItem {
  title: string
  href: string
  description?: string
  disabled?: boolean
}

export interface FooterColumn {
  title: string
  items: NavItem[]
}

export type WorkMode = "Remote" | "Hybrid" | "On-site"
export type ListingStatus = "Open" | "Closing soon" | "Closed"

export interface Opportunity {
  id: string
  orgSlug: string
  type: "Job" | "Project" | "Collaboration"
  title: string
  org: string
  loc: string
  /** Full place for the detail page, e.g. "Pune, Maharashtra, India". */
  place: string
  mode: WorkMode
  exp: "Entry" | "Mid" | "Senior" | "Any"
  cat: string
  pay: string
  status: ListingStatus
}

export interface StaffRole {
  id: string
  role: string
  n: number
  pay: string
  deadline: string
}
export interface WorkWithUs {
  who: string
  desc: string
}
export interface ScheduleItem {
  time: string
  what: string
}

export interface EventItem {
  id: string
  orgSlug: string
  slug: string
  title: string
  org: string
  city: string
  /** Venue and full place, e.g. "Hall 2, Pune, Maharashtra, India". */
  place: string
  venue: string
  /** ISO timestamp; the fields below are its parts in the site's time zone. */
  startsAt: string
  day: number
  year: number
  mon: string
  dow: string
  time: string
  cat: string
  mode: "On-site" | "Remote"
  cap: number
  /** Paid places people can apply for right now. */
  left: number
  status: "Hiring" | "Fully staffed" | "Applications closed" | "Cancelled"
  staff: StaffRole[]
  work: WorkWithUs[]
  about: string
  sched: ScheduleItem[]
}

export type TrustState = "Verified" | "Unverified" | "Pending review"

export interface Freelancer {
  id: string
  slug: string
  name: string
  head: string
  cat: string
  avail: string
  rating: number | null
  n: number
  v: TrustState
  skills: string[]
  rate: string
  city: string
  /** Full place for the profile page, e.g. "Pune, Maharashtra, India". */
  place: string
  yrs: number
  about: string
  services: { title: string; price: string; time: string }[]
  projects: { title: string; desc: string; image?: string }[]
  exp: { role: string; org: string; when: string }[]
  reviews: { by: string; project: string; text: string; stars: number }[]
}
