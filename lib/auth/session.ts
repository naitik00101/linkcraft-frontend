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

const NONCE_KEY = "linkcraft:google-nonce"

/** Random value that ties a Google sign-in to the browser that started it. Kept until one sign-in uses it. */
export const googleNonce = {
  get(): string {
    try {
      const saved = localStorage.getItem(NONCE_KEY)
      if (saved) return saved
      const bytes = crypto.getRandomValues(new Uint8Array(16))
      const nonce = Array.from(bytes, (b) =>
        b.toString(16).padStart(2, "0")
      ).join("")
      localStorage.setItem(NONCE_KEY, nonce)
      return nonce
    } catch {
      // Storage is blocked. The callback then asks the user to sign in another way.
      return ""
    }
  },
  /** True once when `value` is this browser's nonce; it cannot be used again. */
  consume(value: string | null): boolean {
    try {
      const saved = localStorage.getItem(NONCE_KEY)
      if (!saved || saved !== value) return false
      localStorage.removeItem(NONCE_KEY)
      return true
    } catch {
      return false
    }
  },
}

// Builds a login/signup link that carries the page to return to; unsafe values are dropped.
export function withNext(
  path: string,
  next: string | null | undefined
): string {
  const safe = safeNextPath(next)
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path
}
