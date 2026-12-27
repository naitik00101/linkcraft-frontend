import type {
  ApplicationStatus,
  ApplicationView,
  EventView,
  ListingView,
  OrgView,
  Paged,
  ProfileView,
  RegistrationView,
} from "@linkcraft/contracts"

import { apiRequest } from "@/lib/api/client"
import { api } from "@/lib/api/domain"

export const PIPELINE_STAGES = [
  "applied",
  "shortlisted",
  "in_conversation",
  "rejected",
] as const satisfies readonly ApplicationStatus[]

export type PipelineStage = (typeof PIPELINE_STAGES)[number]

export const TABLE_LIMIT = 5

export type Attending = RegistrationView & { event: EventView }

export interface Pipeline {
  listing: ListingView
  counts: Record<PipelineStage, number>
  latest: ApplicationView[]
}

export interface CompanyHomeData {
  org: OrgView
  listings: ListingView[]
  newByListing: Map<string, number>
  newApplicants: number
  inConversation: number
  pipeline: Pipeline | null
  freelancers: ProfileView[]
  eventsOrg: OrgView | null
  nextEvent: EventView | null
  attending: Attending[]
}

const HIRING_KINDS = ["application", "proposal"] as const

const forListing = (id: string, query: Record<string, string> = {}) =>
  apiRequest<Paged<ApplicationView>>(`/listings/${id}/applications`, {
    query,
    auth: true,
  })

const receivedTotal = async (status: ApplicationStatus) => {
  const pages = await Promise.all(
    HIRING_KINDS.map((kind) => api.applications.received({ kind, status }))
  )
  return pages.reduce((sum, page) => sum + page.total, 0)
}

const byNewest = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt)

const isUpcoming = (iso: string, now: number) => new Date(iso).getTime() >= now

const loadPipeline = async (listing: ListingView): Promise<Pipeline> => {
  const [latest, ...totals] = await Promise.all([
    forListing(listing.id),
    ...PIPELINE_STAGES.map((status) => forListing(listing.id, { status })),
  ])
  const counts = Object.fromEntries(
    PIPELINE_STAGES.map((stage, i) => [stage, totals[i].total])
  ) as Record<PipelineStage, number>
  return { listing, counts, latest: latest.items.slice(0, 3) }
}

const loadFreelancers = async (listing: ListingView | undefined) => {
  if (!listing) return []
  const page = await api.profiles.freelancers(
    listing.category ? { category: listing.category } : { q: listing.title }
  )
  return page.items.slice(0, 3)
}

const loadNextEvent = async (eventsOrg: OrgView | null) => {
  if (!eventsOrg) return null
  const now = Date.now()
  const events = await api.events.mine()
  return (
    events
      .filter((e) => e.status !== "cancelled" && isUpcoming(e.startsAt, now))
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] ?? null
  )
}

export async function loadCompanyHome(): Promise<CompanyHomeData | null> {
  const org = await api.orgs.mine("company")
  if (!org) return null

  const [mine, newApplicants, inConversation, organizerOrg, registrations] =
    await Promise.all([
      api.listings.mine(),
      receivedTotal("applied"),
      receivedTotal("in_conversation"),
      api.orgs.mine("organizer"),
      api.events.myRegistrations(),
    ])

  const listings = [...mine].sort(byNewest)
  const newestOpen = listings.find((l) => l.status === "open")
  const eventsOrg = organizerOrg?.parent ? organizerOrg : null
  const shown = listings.slice(0, TABLE_LIMIT)

  const [newCounts, pipeline, freelancers, nextEvent] = await Promise.all([
    Promise.all(
      shown.map((l) => forListing(l.id, { status: "applied" }))
    ),
    newestOpen ? loadPipeline(newestOpen) : null,
    loadFreelancers(newestOpen),
    loadNextEvent(eventsOrg),
  ])

  const now = Date.now()
  return {
    org,
    listings,
    newByListing: new Map(shown.map((l, i) => [l.id, newCounts[i].total])),
    newApplicants,
    inConversation,
    pipeline,
    freelancers,
    eventsOrg,
    nextEvent,
    attending: registrations
      .filter((r) => r.status !== "cancelled" && isUpcoming(r.event.startsAt, now))
      .sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt)),
  }
}
