/**
 * Single fetch wrapper for the backend. Sends cookies, unwraps { success, data }, turns failures into ApiError,
 * and retries once after a silent token refresh when the access cookie has expired.
 */

import type {
  ApiErrorResponse,
  ApiFieldError,
  ApiResponse,
} from "@linkcraft/contracts"

const API_BASE = "/api"

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: ApiFieldError[] = []
  ) {
    super(message)
    this.name = "ApiError"
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  query?: Record<string, string | number | boolean | string[] | undefined>
  auth?: boolean
  // Skips the global error toast; use for background polling so it never spams the user.
  silent?: boolean
}

let refreshing: Promise<boolean> | null = null
let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

let onError: ((message: string) => void) | null = null
let lastShown = { message: "", at: 0 }
const DEDUPE_MS = 3000

export function setErrorHandler(
  handler: ((message: string) => void) | null
): void {
  onError = handler
}

// True for failures the global handler already showed (network, server crash, rate limit), so callers skip a second toast.
export function isReportedGlobally(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 0 || error.status >= 500 || error.status === 429)
  )
}

function reportGlobally(error: ApiError): void {
  if (!onError || !isReportedGlobally(error)) return
  const message =
    error.status === 429
      ? "Too many requests. Please slow down and try again shortly."
      : error.status === 0
        ? error.message
        : "Something went wrong on our side. Please try again."
  const now = Date.now()
  // Same message within 3 seconds is dropped so a burst of failures shows one toast.
  if (message === lastShown.message && now - lastShown.at < DEDUPE_MS) return
  lastShown = { message, at: now }
  onError(message)
}

// Plain-language fallback per status, used when the server text is missing or looks technical.
const FRIENDLY_BY_STATUS: Record<number, string> = {
  400: "Please check the details you entered and try again.",
  401: "Please sign in to continue.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That already exists or has changed. Please refresh and try again.",
  413: "That is too large to send. Please use something smaller.",
  422: "Please check the details you entered and try again.",
  429: "Too many requests. Please slow down and try again shortly.",
}
const GENERIC_MESSAGE = "Something went wrong. Please try again."
// Words that mean the text was written for developers (codes, stack hints, database or framework errors).
const TECHNICAL_TEXT =
  /exception|validation failed|cast to|objectid|e11000|mongo|cannot (get|post|put|patch|delete)|unexpected token|undefined|\bnull\b|\bat\s+\S+\.\w+|\b[45]\d\d\b|\bstatus\b|\bcode\b|internal server/i

/** Never shows numbers or developer wording to users: keeps clear server sentences, replaces the rest. */
function friendlyMessage(raw: string | undefined, status: number): string {
  if (status >= 500)
    return "Something went wrong on our side. Please try again."
  const text = raw?.trim()
  if (!text || TECHNICAL_TEXT.test(text) || text.length > 160) {
    return FRIENDLY_BY_STATUS[status] ?? GENERIC_MESSAGE
  }
  return text
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_MESSAGE
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const query = new URLSearchParams(
    Object.entries(options.query ?? {}).flatMap(([key, value]) => {
      const text = Array.isArray(value) ? value.join(",") : value
      return text === undefined || text === "" ? [] : [[key, String(text)]]
    })
  ).toString()
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers["Content-Type"] = "application/json"

  // console.debug("[api]", options.method ?? "GET", path, query)
  try {
    return await fetch(`${API_BASE}${path}${query ? `?${query}` : ""}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection.", 0)
  }
}

async function sendReporting(
  path: string,
  options: RequestOptions
): Promise<Response> {
  try {
    return await send(path, options)
  } catch (error) {
    if (error instanceof ApiError && !options.silent) reportGlobally(error)
    throw error
  }
}

// Many requests can fail with 401 at once; they all share one refresh call instead of rotating the token several times.
function refreshSession(): Promise<boolean> {
  // console.debug("[api] access token expired, refreshing session")
  refreshing ??= send("/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  let res = await sendReporting(path, options)

  if (res.status === 401 && options.auth && (await refreshSession())) {
    res = await sendReporting(path, options)
  }

  if (res.status === 401 && options.auth) onUnauthorized?.()

  const payload = (await res.json().catch(() => null)) as
    ApiResponse<T> | ApiErrorResponse | null

  if (!res.ok || !payload?.success) {
    const failure = payload && !payload.success ? payload : null
    const error = new ApiError(
      friendlyMessage(failure?.message, res.status),
      res.status,
      failure?.errors
    )
    if (!options.silent) reportGlobally(error)
    throw error
  }
  return payload.data
}
