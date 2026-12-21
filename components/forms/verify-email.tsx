"use client"

/**
 * Landing page for the emailed verification link.
 *
 * Flow:
 * 1. Read `?token=` from the URL and call `authApi.verifyEmail(token)`.
 * 2. On success, redirect to `/onboarding` (instead of `/dashboard`) so new users
 *    complete their 3-step profile setup before entering the workspace.
 * 3. On failure (missing/expired token), show the error and a link back to `/login`.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { useAuth } from "@/components/auth/auth-provider"
import { AuthDone } from "@/components/forms/auth-done"

type State =
  | { status: "verifying" }
  | { status: "verified" }
  | { status: "failed"; message: string }

export function VerifyEmail() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const token = useSearchParams().get("token")
  const [state, setState] = React.useState<State>(
    token
      ? { status: "verifying" }
      : { status: "failed", message: "This verification link is incomplete." }
  )
  // Guard against React Strict Mode double-invoking the effect and consuming the one-time token twice.
  const started = React.useRef(false)

  React.useEffect(() => {
    if (!token || started.current) return
    started.current = true
    authApi
      .verifyEmail(token)
      .then(async () => {
        await Promise.resolve(refreshUser()).catch(() => undefined)
        setState({ status: "verified" })
        // Send newly verified users to onboarding so they can set up their profile first.
        router.replace("/onboarding")
      })
      .catch((error) =>
        setState({ status: "failed", message: errorMessage(error) })
      )
  }, [refreshUser, router, token])

  if (state.status === "verified") {
    return (
      <AuthDone
        icon="check"
        title="Email verified"
        action={{ label: "Continue to onboarding", href: "/onboarding" }}
      >
        You are signed in. Taking you to onboarding to set up your profile.
      </AuthDone>
    )
  }

  if (state.status === "failed") {
    return (
      <p className="form-err" role="alert">
        {state.message} Log in to request a new verification link.{" "}
        <Link className="lnk" href="/login">
          Go to log in
        </Link>
      </p>
    )
  }

  return <p className="lead">Verifying your email…</p>
}
