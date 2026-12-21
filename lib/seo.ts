import type { Metadata } from "next"
import type {
  EventView,
  ListingView,
  OrgView,
  ProfileView,
} from "@linkcraft/contracts"

import { siteConfig } from "@/config/site"

const DEFAULT_PROD_URL = "https://linkcraft-front.vercel.app"
const DEFAULT_DEV_URL = "http://localhost:3000"
export const DEFAULT_OG_IMAGE = "/logo-mark.png"

export type JsonLdValue =
  | string
  | number
  | boolean
  | null
  | JsonLdObject
  | JsonLdValue[]

export interface JsonLdObject {
  [key: string]: JsonLdValue | undefined
}

export interface BuildMetadataInput {
  title: string
  description: string
  path: string
  image?: string
  noIndex?: boolean
  absolute?: boolean
}

function parseUrlCandidate(raw: string | undefined): URL | null {
  const trimmed = raw?.trim()
  if (!trimmed) return null
  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    return new URL(normalized)
  } catch {
    return null
  }
}

export function getSiteUrl(): URL {
  const fromPublic = parseUrlCandidate(process.env.NEXT_PUBLIC_SITE_URL)
  if (fromPublic) return fromPublic

  const fromVercel = parseUrlCandidate(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
  )
  if (fromVercel) return fromVercel

  const fallback =
    process.env.NODE_ENV === "development" ? DEFAULT_DEV_URL : DEFAULT_PROD_URL
  return new URL(fallback)
}

export function absoluteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString()
}

export function summarizeDescription(
  text: string | undefined,
  fallback: string,
  maxLength = 155
): string {
  const normalized = text?.replace(/\s+/g, " ").trim()
  if (!normalized) return fallback
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`
}

export function buildMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
  absolute = false,
}: BuildMetadataInput): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title,
      description,
      url: path,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  }
}

export function websiteJsonLd(): JsonLdObject {
  const siteUrl = getSiteUrl().origin
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteUrl,
    description: siteConfig.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/explore?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

const EMPLOYMENT_TYPE: Record<ListingView["type"], string> = {
  job: "FULL_TIME",
  project: "CONTRACTOR",
  collaboration: "OTHER",
}

export function jobPostingJsonLd(listing: ListingView): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: listing.title,
    description: listing.description,
    url: absoluteUrl(`/opportunities/${listing.id}`),
    datePosted: listing.createdAt,
    validThrough: listing.deadline ?? undefined,
    employmentType: EMPLOYMENT_TYPE[listing.type],
    occupationalCategory: listing.category || undefined,
    hiringOrganization: {
      "@type": "Organization",
      name: listing.org.name,
      sameAs: absoluteUrl(`/companies/${listing.org.slug}`),
    },
    jobLocationType: listing.mode === "remote" ? "TELECOMMUTE" : undefined,
    jobLocation: listing.city
      ? {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: listing.city,
          },
        }
      : undefined,
  }
}

export function eventJsonLd(event: EventView, image?: string): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.about,
    url: absoluteUrl(`/events/${event.slug}`),
    image: image ? absoluteUrl(image) : undefined,
    startDate: event.startsAt,
    eventStatus:
      event.status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : "https://schema.org/EventScheduled",
    eventAttendanceMode:
      event.mode === "remote"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : "https://schema.org/OfflineEventAttendanceMode",
    location:
      event.mode === "remote"
        ? {
            "@type": "VirtualLocation",
            url: absoluteUrl(`/events/${event.slug}`),
          }
        : {
            "@type": "Place",
            name: event.venue || event.city || "Venue TBD",
            address: event.city
              ? {
                  "@type": "PostalAddress",
                  addressLocality: event.city,
                }
              : undefined,
          },
    organizer: {
      "@type": "Organization",
      name: event.org.name,
      url: absoluteUrl(`/organizers/${event.org.slug}`),
    },
    maximumAttendeeCapacity: event.capacity,
    remainingAttendeeCapacity: Math.max(
      event.capacity - event.registeredCount,
      0
    ),
  }
}

export function personJsonLd(profile: ProfileView): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: absoluteUrl(`/freelancers/${profile.slug}`),
    jobTitle: profile.headline || undefined,
    description: profile.about || undefined,
    knowsAbout: profile.skills.length > 0 ? profile.skills : undefined,
    homeLocation: profile.city
      ? {
          "@type": "Place",
          name: profile.city,
        }
      : undefined,
    sameAs: profile.links.length > 0 ? profile.links : undefined,
  }
}

export function organizationJsonLd(org: OrgView): JsonLdObject {
  const path =
    org.kind === "organizer"
      ? `/organizers/${org.slug}`
      : `/companies/${org.slug}`
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: org.name,
    url: absoluteUrl(path),
    description: org.about || undefined,
    sameAs: org.website ? [org.website] : undefined,
    address: org.city
      ? {
          "@type": "PostalAddress",
          addressLocality: org.city,
        }
      : undefined,
  }
}
