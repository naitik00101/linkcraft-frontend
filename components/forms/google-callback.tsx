"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { landingRole, pendingOnboarding } from "@linkcraft/contracts"

import { errorMessage } from "@/lib/api/client"
import { googleNonce, safeNextPath } from "@/lib/auth/session"
import { useAuth } from "@/components/auth/auth-provider"

type State = { status: "verifying" } | { status: "failed"; message: string }

export function GoogleCallback() {
  const router = useRouter()
  const { completeGoogleSignIn } = useAuth()
  const searchParams = useSearchParams()
  const code = searchParams.get("code")
  const nonce = searchParams.get("nonce")
  const next = safeNextPath(searchParams.get("next"))
  const [state, setState] = React.useState<State>(
    code
      ? { status: "verifying" }
      : { status: "failed", message: "This sign-in link is incomplete." }
  )
  const started = React.useRef(false)

  React.useEffect(() => {
    if (!code || started.current) return
    started.current = true
    if (!googleNonce.consume(nonce)) {
      setState({ status: "failed", message: "This sign-in was not started in this browser. Please try again." })
      return
    }
    completeGoogleSignIn(code)
      .then((user) => {
        router.replace(
          pendingOnboarding(user).length ? "/onboarding" : (next ?? `/dashboard/${landingRole(user)}`)
        )
      })
      .catch((error) => setState({ status: "failed", message: errorMessage(error) }))
  }, [code, completeGoogleSignIn, next, nonce, router])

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
