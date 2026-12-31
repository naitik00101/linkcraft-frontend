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

// Only same-site relative paths are allowed, so `?next=` can't be abused as an open redirect. The URL parser decides,
// because it reads //evil.com, /\evil.com and even "/<tab>/evil.com" as another site, exactly like the browser does.
// Encoded slashes and control characters are refused too, but only in the path: "?q=UI%2FUX" is a normal search.
export function safeNextPath(value: string | null | undefined): string | null {
  if (!value?.startsWith("/") || /[\u0000-\u001f\\]/.test(value)) return null
  if (/%(0\d|1[\da-f]|2f|5c)/i.test(value.split(/[?#]/)[0])) return null
  try {
    const base = "http://same-site.invalid"
    return new URL(value, base).origin === base ? value : null
  } catch {
    return null
  }
}

// Builds a login/signup link that carries the page to return to; unsafe values are dropped.
export function withNext(
  path: string,
  next: string | null | undefined
): string {
  const safe = safeNextPath(next)
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path
}
