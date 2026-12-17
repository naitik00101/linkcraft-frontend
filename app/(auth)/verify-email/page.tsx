/**
 * /verify-email page: the user lands here from the link in the verification email.
 *
 * Server component shell (heading + metadata). The work happens in the client
 * VerifyEmail component, which reads ?token= from the URL and calls the API.
 * Flow: email link → /verify-email?token=... → VerifyEmail → authApi → success/error message
 */

import { Suspense } from "react"
import type { Metadata } from "next"

import { VerifyEmail } from "@/components/forms/verify-email"

export const metadata: Metadata = {
  title: "Verify email",
  description: "Verify your LinkCraft email address.",
}

/** Renders the heading and the client-side verifier. */
export default function VerifyEmailPage() {
  return (
    <>
      <h1>Verify your email</h1>
      {/* Suspense is required because VerifyEmail reads ?token= via useSearchParams. */}
      <Suspense>
        <VerifyEmail />
      </Suspense>
    </>
  )
}
