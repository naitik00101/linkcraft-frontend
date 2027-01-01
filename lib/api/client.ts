/**
 * Single fetch wrapper for the backend. Sends cookies, unwraps { success, data }, turns failures into ApiError,
 * and retries once after a silent token refresh when the access cookie has expired.
 *
 * Who uses it: lib/api/auth.ts (authApi), lib/api/domain.ts (api.*), the hooks useApi/usePaged (through those),
 * and AuthProvider, which plugs in the "signed out" and "show a toast" callbacks below.
 *
 * Data flow:
 *   component → apiRequest(path, options) → fetch("/api" + path) → Next.js rewrite (next.config.mjs)
 *   → NestJS at API_ORIGIN → { success, data } envelope → apiRequest returns `data` → component state
 *
 * Failure flow:
 *   401 on an `auth` call → one shared POST /auth/refresh → retry once → still 401 → onUnauthorized (AuthProvider logs out)
 *   network / 5xx / 429 → ApiError → one deduped global toast (onError) → caller catches and decides what else to show
 *   400 / 404 / 409 ... → ApiError with a friendly message and field errors → caller shows it next to the form
 *
 * Why one wrapper: every screen gets the same cookie handling, refresh logic and friendly errors for free,
 * and no component ever sees raw server text, stack traces or status codes.
 */

import type {
  ApiErrorResponse,
  ApiFieldError,
  ApiResponse,
} from "@linkcraft/contracts"

// Same-origin prefix for every call. next.config.mjs rewrites "/api/*" to the NestJS server, so the browser
// never talks to another origin: no CORS setup is needed and the httpOnly auth cookies are sent automatically.
const API_BASE = "/api"

/**
 * The only error type apiRequest throws, so callers can handle every failure with one `catch`.
 *
 * @param message - Already user-friendly text (see friendlyMessage); safe to show in the UI as-is.
 * @param status - HTTP status code, or 0 when the server could not be reached at all.
 * @param fieldErrors - Per-field validation errors from the API (`path` is the field name, e.g. "email"),
 *   used by forms to show the message under the right input.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: ApiFieldError[] = []
  ) {
    super(message)
    // Shows "ApiError" (not "Error") in the console and in stack traces, which makes failures easier to spot.
    this.name = "ApiError"
  }
}

/** Options for apiRequest. All fields are optional, so `apiRequest(path)` is a plain GET. */
interface RequestOptions {
  /** HTTP verb. Defaults to "GET". */
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  /** Request body, sent as JSON. Leave undefined for GET so no body or Content-Type header is sent. */
  body?: unknown
  /** Query string values. undefined and "" are skipped; arrays are sent comma-joined ("a,b,c"). */
  query?: Record<string, string | number | boolean | string[] | undefined>
  /**
   * Marks a call that needs a signed-in user. Only these calls try a token refresh on 401 and, if that fails,
   * tell AuthProvider the session is over. Public calls (and sign-in itself) never do.
   */
  auth?: boolean
  // Skips the global error toast; use for background polling so it never spams the user.
  silent?: boolean
  signal?: AbortSignal
}

// The refresh call that is running right now, shared by every request that got 401 at the same moment.
// null means no refresh is in progress. Module-level so all callers in the tab see the same promise.
let refreshing: Promise<boolean> | null = null
// Set by AuthProvider. Called when an `auth` request is still 401 after a refresh, i.e. the session is really over.
let onUnauthorized: (() => void) | null = null

/**
 * Registers what to do when the session can no longer be refreshed (AuthProvider clears the user,
 * which makes RequireAuth redirect to /login). Pass null to unregister, e.g. when AuthProvider unmounts.
 * Only one handler exists at a time; a new call replaces the old one.
 */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

// Set by AuthProvider to show a toast. This file has no UI of its own, so it only calls this hook.
let onError: ((message: string) => void) | null = null
// The last global message and when it was shown, used to drop repeats inside DEDUPE_MS.
let lastShown = { message: "", at: 0 }
// Repeats of the same global message within this many milliseconds are not shown again.
const DEDUPE_MS = 3000

/**
 * Registers the function that shows global errors (no connection, server crash, rate limit).
 * AuthProvider passes `toast`; pass null to unregister. Only one handler exists at a time.
 */
export function setErrorHandler(
  handler: ((message: string) => void) | null
): void {
  onError = handler
}

/**
 * True for failures the global handler already showed (network, server crash, rate limit), so callers skip a second toast.
 *
 * Typical use in a catch block: `if (!isReportedGlobally(error)) toast(errorMessage(error))`.
 *
 * @param error - Anything caught from a `try` or `.catch`.
 * @returns true for an ApiError with status 0 (no connection), any 5xx, or 429 (too many requests).
 */
export function isReportedGlobally(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 0 || error.status >= 500 || error.status === 429)
  )
}

/**
 * Shows one toast for network, server and rate-limit errors. Other errors (400, 404, 409 ...) are left to the
 * caller, because only the caller knows if the message belongs under a form field, in a toast, or nowhere.
 * Side effect: updates `lastShown` and calls the handler set by setErrorHandler.
 */
function reportGlobally(error: ApiError): void {
  // Nothing to do if no handler is registered yet (before AuthProvider mounts) or the error is not a global kind.
  if (!onError || !isReportedGlobally(error)) return
  // 429 and 5xx get a fixed sentence; status 0 already carries the friendly "Cannot reach the server" text from send().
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
  // console.debug("[api] global error toast", error.status, message)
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
// Last-resort text for statuses missing from the table above and for thrown values that are not ApiError.
const GENERIC_MESSAGE = "Something went wrong. Please try again."
// Words that mean the text was written for developers (codes, stack hints, database or framework errors).
const TECHNICAL_TEXT =
  /exception|validation failed|cast to|objectid|e11000|mongo|cannot (get|post|put|patch|delete)|unexpected token|undefined|\bnull\b|\bat\s+\S+\.\w+|\b[45]\d\d\b|\bstatus\b|\bcode\b|internal server/i

/**
 * Never shows numbers or developer wording to users: keeps clear server sentences, replaces the rest.
 *
 * @param raw - The `message` field of the API error envelope; may be missing (empty body, proxy error page).
 * @param status - HTTP status, used to pick the fallback sentence from FRIENDLY_BY_STATUS.
 * @returns A short sentence that is safe to show in the UI.
 */
function friendlyMessage(raw: string | undefined, status: number): string {
  // 5xx text is internal detail (stack traces, database errors), so it is never shown, whatever it says.
  if (status >= 500)
    return "Something went wrong on our side. Please try again."
  const text = raw?.trim()
  // Fall back when the text is empty, reads like a developer message, or is too long for a toast or form hint.
  if (!text || TECHNICAL_TEXT.test(text) || text.length > 160) {
    return FRIENDLY_BY_STATUS[status] ?? GENERIC_MESSAGE
  }
  // A clear server sentence such as "This email is already registered." is kept word for word.
  return text
}

/**
 * Turns anything caught into text for the UI.
 * ApiError messages are already friendly; anything else (a bug, a thrown string) gets the generic sentence,
 * so raw errors never reach the screen.
 */
export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_MESSAGE
}

/**
 * Low-level fetch: builds the URL and body, sends the request once, and returns the raw Response.
 * It does not read the body or look at the status; apiRequest does that.
 *
 * @throws ApiError with status 0 when no response arrived at all (offline, DNS failure, server down).
 */
async function send(path: string, options: RequestOptions): Promise<Response> {
  // Build "a=1&tags=x,y": arrays are comma-joined (the API splits them back), and undefined or "" values are
  // dropped so an empty filter never reaches the API as `?city=`. flatMap lets one entry turn into zero or one pairs.
  const query = new URLSearchParams(
    Object.entries(options.query ?? {}).flatMap(([key, value]) => {
      const text = Array.isArray(value) ? value.join(",") : value
      return text === undefined || text === "" ? [] : [[key, String(text)]]
    })
  ).toString()
  const headers: Record<string, string> = {}
  // Only JSON bodies are ever sent, so the header is added only when there is a body; GETs stay header-free.
  if (options.body !== undefined) headers["Content-Type"] = "application/json"

  // console.debug("[api]", options.method ?? "GET", path, query)
  try {
    // Relative URL on the same origin: fetch's default credentials mode ("same-origin") attaches the auth
    // cookies, so no token is ever read or stored in JavaScript. The "?" is added only when there is a query.
    return await fetch(`${API_BASE}${path}${query ? `?${query}` : ""}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    // fetch only rejects when no response arrived at all. HTTP errors (4xx/5xx) resolve normally and are
    // handled in apiRequest. Status 0 is this file's code for "no connection".
    // console.debug("[api] network failure", path)
    throw new ApiError("Cannot reach the server. Check your connection.", 0)
  }
}

/**
 * send() plus the global toast for network failures.
 * Kept apart from send() so the refresh call (which uses send() directly) fails quietly instead of adding a toast.
 *
 * @throws ApiError with status 0 when the network call fails (after showing the toast, unless `silent`).
 */
async function sendReporting(
  path: string,
  options: RequestOptions
): Promise<Response> {
  try {
    return await send(path, options)
  } catch (error) {
    // Show "Cannot reach the server" once, then re-throw so the caller can still stop its spinner or roll back.
    if (error instanceof ApiError && !options.silent) reportGlobally(error)
    throw error
  }
}

/**
 * Asks the API for a new access cookie, using the httpOnly refresh cookie the browser sends automatically.
 * Many requests can fail with 401 at once; they all share one refresh call instead of rotating the token several times.
 *
 * @returns true when the refresh worked (the server set fresh cookies), false otherwise. Never throws.
 */
function refreshSession(): Promise<boolean> {
  // console.debug("[api] access token expired, refreshing session")
  // `??=` starts a refresh only when none is running; every later caller awaits the same promise.
  refreshing ??= send("/auth/refresh", { method: "POST" })
    // Any 2xx means new cookies were set; any other status means the refresh cookie is missing, expired or revoked.
    .then((res) => res.ok)
    // A network failure also counts as "refresh failed", so callers fall through to the normal 401 handling.
    .catch(() => false)
    // Clear the shared promise when done, so the next expiry (minutes later) starts a fresh refresh.
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

/**
 * Calls the backend and returns the unwrapped `data` from the { success, data } envelope.
 *
 * Flow: sendReporting → (401 on an `auth` call → refreshSession → retry once) → parse JSON → `data` or ApiError
 *
 * @param path - API path without the "/api" prefix, e.g. "/auth/me" or "/listings".
 * @param options - Method, body, query and the `auth` / `silent` flags (see RequestOptions).
 * @returns The `data` field of a successful response, typed as T.
 * @throws ApiError for a network failure (status 0), any non-2xx status, or a body that is not a success envelope.
 *   Network, 5xx and 429 errors are also shown as one global toast unless `silent` is set.
 *
 * Example: `const me = await apiRequest<AuthUser>("/auth/me", { auth: true })`
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  let res = await sendReporting(path, options)
  options.signal?.throwIfAborted()

  // Access cookie expired: refresh it once and retry the same request. Only `auth` calls do this, so a wrong
  // password on /auth/sign-in (also a 401) is never retried. If the refresh fails, the 401 is kept as-is.
  if (res.status === 401 && options.auth && (await refreshSession())) {
    // console.debug("[api] refresh ok, retrying", path)
    res = await sendReporting(path, options)
  }

  // Still 401 after the refresh attempt: the session is really over, so AuthProvider clears the user
  // and RequireAuth sends them to /login. The error is still thrown below so the caller can stop loading.
  if (res.status === 401 && options.auth) onUnauthorized?.()

  // Read the JSON envelope. An empty or non-JSON body (204, a proxy error page) becomes null instead of throwing.
  const payload = (await res.json().catch(() => null)) as
    ApiResponse<T> | ApiErrorResponse | null
  options.signal?.throwIfAborted()

  // Fail on a bad status OR on a 2xx whose body is not { success: true }, so callers never get half-valid data.
  if (!res.ok || !payload?.success) {
    // Trust the server's message and field errors only when the body really is an error envelope.
    const failure = payload && !payload.success ? payload : null
    const error = new ApiError(
      friendlyMessage(failure?.message, res.status),
      res.status,
      failure?.errors
    )
    // console.debug("[api] request failed", options.method ?? "GET", path, res.status, failure)
    if (!options.silent) reportGlobally(error)
    throw error
  }
  return payload.data
}
