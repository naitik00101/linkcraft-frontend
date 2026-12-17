"use client"

/**
 * Landing page for the emailed link; a valid token signs the user in and sends them to the dashboard.
 */

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { AuthDone } from "@/components/forms/auth-done"

type State =
  | { status: "verifying" }
  | { status: "verified" }
  | { status: "failed"; message: string }

export function VerifyEmail() {
  const token = useSearchParams().get("token")
  const [state, setState] = React.useState<State>(
    token
      ? { status: "verifying" }
      : { status: "failed", message: "This verification link is incomplete." }
  )
  const started = React.useRef(false)

  React.useEffect(() => {
    if (!token || started.current) return
    started.current = true
    authApi
      .verifyEmail(token)
      .then(() => setState({ status: "verified" }))
      .catch((error) =>
        setState({ status: "failed", message: errorMessage(error) })
      )
  }, [token])

  if (state.status === "verified") {
    return (
      <AuthDone
        icon="check"
        title="Email verified"
        action={{ label: "Open your dashboard", href: "/dashboard" }}
      >
        You are signed in. Finish your profile from the dashboard.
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
