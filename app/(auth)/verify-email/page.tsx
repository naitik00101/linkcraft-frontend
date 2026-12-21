/**
 * /verify-email page: 6-digit email OTP entry shown after sign-up (or from an email button).
 *
 * Server component shell (heading + metadata). Interactive verification lives in VerifyEmail.
 * Flow: /signup → /verify-email?email=... → VerifyEmail (6-digit OTP) → refreshUser → /onboarding
 */

import { Suspense } from "react"
import type { Metadata } from "next"

import { VerifyEmail } from "@/components/forms/verify-email"

export const metadata: Metadata = {
  title: "Verify email",
  description: "Enter the 6-digit verification code sent to your email.",
}

/** Renders the heading and the client-side OTP verifier. */
export default function VerifyEmailPage() {
  return (
    <>
      <h1>Verify your email</h1>
      <p className="lead">Enter the 6-digit code we sent to your inbox.</p>
      {/* Suspense is required because VerifyEmail reads ?email= via useSearchParams. */}
      <Suspense>
        <VerifyEmail />
      </Suspense>
    </>
  )
}
