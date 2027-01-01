"use client"

/**
 * Full-page link (not a fetch) to the backend's Google OAuth start route.
 * Must be a real navigation: Google redirects the browser back to the backend's own origin,
 * which only a top-level navigation (not an XHR/fetch under /api) can follow.
 *
 * The link carries a random nonce kept in this browser. The backend returns it with the sign-in code and
 * GoogleCallback compares the two, so nobody can sign a visitor in to a different account with a prepared link.
 */

import * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import { googleNonce, safeNextPath } from "@/lib/auth/session"

export function GoogleSignInButton({
  next,
  label = "Continue with Google",
}: {
  next?: string | null
  label?: string
}) {
  const apiOrigin = process.env.NEXT_PUBLIC_API_ORIGIN ?? ""
  const safeNext = safeNextPath(next)
  // Set after hydration: the server cannot know this browser's nonce.
  const [nonce, setNonce] = React.useState("")
  React.useEffect(() => setNonce(googleNonce.get()), [])
  const query = new URLSearchParams({
    ...(safeNext ? { next: safeNext } : {}),
    ...(nonce ? { nonce } : {}),
  }).toString()
  const href = `${apiOrigin}/api/auth/google${query ? `?${query}` : ""}`

  return (
    <a href={href} className={buttonVariants({ variant: "light", size: "lg", block: true })}>
      <GoogleIcon />
      {label}
    </a>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.98v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72A5.41 5.41 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.98A9 9 0 0 0 0 9c0 1.45.35 2.83.98 4.05l2.99-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.59-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .98 4.95l2.99 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  )
}
