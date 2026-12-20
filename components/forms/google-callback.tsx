"use client"

/**
 * Landing page for the redirect back from the backend's Google OAuth callback.
 *
 * Flow:
 * 1. Read `?code=` (and optional `?next=`) from the URL and redeem the code via
 *    useAuth().completeGoogleSignIn, which calls POST /api/auth/google/exchange.
 * 2. On success: first-ever login (user.lastLoginAt was null) → /onboarding, same as
 *    email verification; a returning user → `next` or their primary role dashboard.
 * 3. On failure (missing/expired/already-used code), show the error and a link back to /login.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { errorMessage } from "@/lib/api/client"
import { safeNextPath } from "@/lib/auth/session"
import { useAuth } from "@/components/auth/auth-provider"

type State = { status: "verifying" } | { status: "failed"; message: string }

export function GoogleCallback() {
  const router = useRouter()
  const { completeGoogleSignIn } = useAuth()
  const searchParams = useSearchParams()
  const code = searchParams.get("code")
  const next = safeNextPath(searchParams.get("next"))
  const [state, setState] = React.useState<State>(
    code
      ? { status: "verifying" }
      : { status: "failed", message: "This sign-in link is incomplete." }
  )
  // Guard against React Strict Mode double-invoking the effect and redeeming the one-time code twice.
  const started = React.useRef(false)

  React.useEffect(() => {
    if (!code || started.current) return
    started.current = true
    completeGoogleSignIn(code)
      .then((user) => {
        // user.lastLoginAt reflects the login BEFORE this one; null means this is the account's first ever.
        router.replace(user.lastLoginAt === null ? "/onboarding" : (next ?? `/dashboard/${user.roles[0]}`))
      })
      .catch((error) => setState({ status: "failed", message: errorMessage(error) }))
  }, [code, completeGoogleSignIn, next, router])

  if (state.status === "failed") {
    return (
      <p className="form-err" role="alert">
        {state.message}{" "}
        <Link className="lnk" href="/login">
          Go to log in
        </Link>
      </p>
    )
  }

  return <p className="lead">Signing you in…</p>
}
