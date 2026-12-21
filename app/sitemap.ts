import type { MetadataRoute } from "next"
import type {
  EventView,
  ListingView,
  Paged,
  ProfileView,
} from "@linkcraft/contracts"

import { serverGet } from "@/lib/api/server"
import { absoluteUrl } from "@/lib/seo"

export const revalidate = 300

const STATIC_ROUTES: Array<{
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  priority: number
}> = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/explore", changeFrequency: "daily", priority: 0.9 },
  { path: "/events", changeFrequency: "daily", priority: 0.9 },
  { path: "/freelancers", changeFrequency: "daily", priority: 0.9 },
  { path: "/founders", changeFrequency: "weekly", priority: 0.8 },
  { path: "/for-freelancers", changeFrequency: "weekly", priority: 0.8 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/legal", changeFrequency: "monthly", priority: 0.4 },
]

async function fetchAllPages<T>(path: string, maxPages = 10): Promise<T[]> {
  const first = await serverGet<Paged<T>>(`${path}?page=1`, revalidate)
  if (!first || first.items.length === 0) return []

  const totalPages = Math.min(
    Math.ceil(first.total / Math.max(first.pageSize, 1)),
    maxPages
  )
  if (totalPages <= 1) return first.items

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      serverGet<Paged<T>>(`${path}?page=${i + 2}`, revalidate)
    )
  )

  return [
    ...first.items,
    ...rest.flatMap((page) => page?.items ?? []),
  ]
}

function validDate(iso: string | undefined): Date | undefined {
  if (!iso) return undefined
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  const [listings, events, freelancers] = await Promise.all([
    fetchAllPages<ListingView>("/listings"),
    fetchAllPages<EventView>("/events"),
    fetchAllPages<ProfileView>("/freelancers"),
  ])

  const companySlugs = new Set<string>()
  const listingEntries: MetadataRoute.Sitemap = listings.map((listing) => {
    if (listing.org.slug) companySlugs.add(listing.org.slug)
    return {
      url: absoluteUrl(`/opportunities/${listing.id}`),
      lastModified: validDate(listing.createdAt),
      changeFrequency: "daily",
      priority: 0.8,
    }
  })

  const organizerSlugs = new Set<string>()
  const eventEntries: MetadataRoute.Sitemap = events.map((event) => {
    if (event.org.slug) organizerSlugs.add(event.org.slug)
    return {
      url: absoluteUrl(`/events/${event.slug}`),
      changeFrequency: "daily",
      priority: 0.8,
    }
  })

  const freelancerEntries: MetadataRoute.Sitemap = freelancers.map(
    (freelancer) => ({
      url: absoluteUrl(`/freelancers/${freelancer.slug}`),
      changeFrequency: "weekly",
      priority: 0.7,
    })
  )

  const companyEntries: MetadataRoute.Sitemap = Array.from(companySlugs).map(
    (slug) => ({
      url: absoluteUrl(`/companies/${slug}`),
      changeFrequency: "weekly",
      priority: 0.7,
    })
  )

  const organizerEntries: MetadataRoute.Sitemap = Array.from(
    organizerSlugs
  ).map((slug) => ({
    url: absoluteUrl(`/organizers/${slug}`),
    changeFrequency: "weekly",
    priority: 0.7,
  }))

  return [
    ...staticEntries,
    ...listingEntries,
    ...eventEntries,
    ...freelancerEntries,
    ...companyEntries,
    ...organizerEntries,
  ]
}
