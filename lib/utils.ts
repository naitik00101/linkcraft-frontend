import { clsx, type ClassValue } from "clsx"

import type { EventItem } from "@/types"

/** Merge class names. Same signature as the shadcn/ui helper, minus Tailwind merging. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export const initials = (name: string): string =>
  name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase()

export const unique = (values: string[]): string[] =>
  Array.from(new Set(values)).sort()

export type AvailabilityKey = "now" | "soon" | "limited"

export const availabilityKey = (label: string): AvailabilityKey =>
  label === "Available now"
    ? "now"
    : label.startsWith("Limited")
      ? "limited"
      : "soon"

export const seatsLabel = (ev: Pick<EventItem, "left" | "cap">): string =>
  ev.left === 0 ? "No seats left" : `${ev.left} of ${ev.cap} seats left`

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
