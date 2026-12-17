"use client"

/**
 * Reads the ?q= search term from the URL for list pages.
 */

import { useSearchParams } from "next/navigation"

/** The `?q=` search term, lower-cased and trimmed. Set by <HeroSearch />. */
export function useSearchTerm() {
  return (useSearchParams().get("q") ?? "").toLowerCase().trim()
}
