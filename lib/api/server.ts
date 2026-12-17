import "server-only"

/**
 * Fetch helper for server components (public pages). Cached for 60s; failures return null so a page can show a 404 instead of crashing.
 */

import type { ApiResponse } from "@linkcraft/contracts"

const ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4000"

/** Public GET used by server components. Returns null on 404 or when the API is down. */
export async function serverGet<T>(
  path: string,
  revalidate = 60
): Promise<T | null> {
  try {
    const res = await fetch(`${ORIGIN}/api${path}`, { next: { revalidate } })
    if (!res.ok) return null
    const payload = (await res.json()) as ApiResponse<T>
    return payload.success ? payload.data : null
  } catch {
    return null
  }
}
