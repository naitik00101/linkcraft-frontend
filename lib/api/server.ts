import "server-only"

/**
 * Fetch helper for server components (public pages). Cached for 60s; failures return null so a page can show a 404 instead of crashing.
 *
 * Who uses it: the public detail pages and the home page under app/(marketing) (events, freelancers,
 * opportunities, companies, organizers), which then map the result with lib/adapters.ts.
 *
 * Data flow:
 *   server component → serverGet(path) → fetch(API_ORIGIN + "/api" + path) (server to server, no rewrite)
 *   → NestJS → { success, data } → `data` or null → page renders it or calls notFound()
 *
 * Why separate from lib/api/client.ts: this runs on the Next.js server, where there is no browser cookie jar,
 * no toast and no relative URL. It only reads public data, so it needs no auth, refresh or error mapping.
 * The "server-only" import above makes the build fail if a client component imports this file by mistake.
 */

import type { ApiResponse } from "@linkcraft/contracts"

// Full backend URL. A relative "/api" would not work here because server-side fetch has no page origin.
// Same default as next.config.mjs, so the app runs locally without an env file.
const ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4000"

/**
 * Public GET used by server components. Returns null on 404 or when the API is down.
 *
 * @param path - API path without the "/api" prefix, e.g. "/events/demo-night".
 * @param revalidate - Seconds Next.js may serve the cached response before fetching again (ISR). Default 60.
 * @returns The unwrapped `data`, or null for any failure (non-2xx, error envelope, network error, bad JSON).
 *   Never throws, so a page can decide between notFound() and an empty section.
 */
export async function serverGet<T>(
  path: string,
  revalidate = 60
): Promise<T | null> {
  try {
    // `next.revalidate` caches the response in the Next.js data cache, so many visitors share one API call.
    const res = await fetch(`${ORIGIN}/api${path}`, { next: { revalidate } })
    // 404 (unknown slug) and every other non-2xx are treated as "no data"; the page decides what to show.
    // console.debug("[serverGet]", path, res.status)
    if (!res.ok) return null
    const payload = (await res.json()) as ApiResponse<T>
    // Unwrap the envelope; a body without success: true is treated as missing data too.
    return payload.success ? payload.data : null
  } catch {
    // Network error or invalid JSON: return null so the page renders a fallback instead of a 500 error.
    // console.debug("[serverGet] failed", path)
    return null
  }
}
