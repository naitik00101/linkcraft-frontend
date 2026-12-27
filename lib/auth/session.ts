/**
 * Small client-side auth helpers: session-cookie check and safe handling of the post-login `next` redirect.
 */

import { AUTH_COOKIES } from "@linkcraft/contracts"

// The session cookie is a non-httpOnly flag, so JS can tell "maybe logged in" without calling the API.
export function hasSessionCookie(): boolean {
  return document.cookie
    .split("; ")
    .some((cookie) => cookie.startsWith(`${AUTH_COOKIES.session}=`))
}

// Only same-site relative paths are allowed, so `?next=` can't be abused as an open redirect (//evil.com, /\evil.com).
export function safeNextPath(value: string | null | undefined): string | null {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\u0000-\u001f\\]|%(0\d|1[\da-f]|2f|5c)/i.test(value)
  ) {
    return null
  }
  return value
}

// Builds a login/signup link that carries the page to return to; unsafe values are dropped.
export function withNext(
  path: string,
  next: string | null | undefined
): string {
  const safe = safeNextPath(next)
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path
}
