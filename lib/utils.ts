import { clsx, type ClassValue } from "clsx"

import type { LocationView } from "@linkcraft/contracts"

import type { EventItem } from "@/types"

/** Merge class names. Same signature as the shadcn/ui helper, minus Tailwind merging. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export const initials = (name?: string | null): string => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return "M"
  return (
    parts
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "M"
  )
}

export const displayName = (
  user?: { name?: string | null; email?: string | null } | null
): string =>
  user?.name?.trim() || user?.email?.split("@")[0]?.trim() || "Member"

export const firstName = (
  user?: { name?: string | null; email?: string | null } | null
): string => displayName(user).split(/\s+/)[0] || "there"

/** The place of any API row. Missing parts become "": a backend without the country and state fields sends only a city. */
export const placeOf = (row?: Partial<LocationView> | null): LocationView => ({
  country: row?.country ?? "",
  state: row?.state ?? "",
  city: row?.city ?? "",
})

/** Short place for cards: the most precise part we have. */
export const shortPlace = (l: LocationView): string => l.city || l.state || l.country

/** Full place for detail pages, e.g. "Pune, Maharashtra, India". Skips empty and repeated parts (Delhi, Delhi). */
export const fullPlace = (l: LocationView): string =>
  Array.from(new Set([l.city, l.state, l.country].filter(Boolean))).join(", ")

export const unique = (values: string[]): string[] =>
  Array.from(new Set(values)).sort()

export type AvailabilityKey = "now" | "soon" | "limited"

export const availabilityKey = (label: string): AvailabilityKey =>
  label === "Available now"
    ? "now"
    : label.startsWith("Limited")
      ? "limited"
      : "soon"

export const crewLabel = (ev: Pick<EventItem, "left" | "status">): string =>
  ev.status !== "Hiring" ? ev.status : `${ev.left} paid ${ev.left === 1 ? "place" : "places"} open`

/** True when nothing is selected, or any of the item's values is selected. */
export const matchesAny = (
  selected: string[] | undefined,
  value: string | string[]
): boolean =>
  !selected ||
  selected.length === 0 ||
  (Array.isArray(value) ? value : [value]).some((v) => selected.includes(v))

/** Cover gradients for event cards, profile tiles and portfolio placeholders. */
const COVERS = [
  ["#0660cc", "#63b5ed"],
  ["#0a1740", "#4a6fd8"],
  ["#6a8cf5", "#38a6f0"],
  ["#1a2c68", "#0874f9"],
] as const

export const coverAt = (i: number) => COVERS[i % COVERS.length]
