/**
 * /auth/google/callback page: the backend redirects here after a successful Google sign-in.
 *
 * Server component shell (heading + metadata). The work happens in the client
 * GoogleCallback component, which reads ?code= (and ?next=) and redeems the code.
 * Flow: backend redirect → /auth/google/callback?code=... → GoogleCallback → completeGoogleSignIn → onboarding/dashboard
 */

import { Suspense } from "react"
import type { Metadata } from "next"

import { GoogleCallback } from "@/components/forms/google-callback"

export const metadata: Metadata = {
  title: "Signing in…",
  description: "Completing Google sign-in to LinkCraft.",
}

/** Renders the heading and the client-side code exchanger. */
export default function GoogleCallbackPage() {
  return (
    <>
      <h1>Signing you in</h1>
      {/* Suspense is required because GoogleCallback reads ?code= via useSearchParams. */}
      <Suspense>
        <GoogleCallback />
      </Suspense>
    </>
  )
}
