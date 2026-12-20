/**
 * /reset-password page: step 2 of "forgot password". The user opens the emailed link and
 * picks a new password.
 *
 * Server component shell; ResetPasswordForm (client) reads ?token= and submits it.
 * Flow: /reset-password?token=... → ResetPasswordForm → authApi.resetPassword({ token, password }) → "done" message → user logs in again
 */

import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { ResetPasswordForm } from "@/components/forms/reset-password-form"

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Choose a new password for your LinkCraft account.",
}

/** Renders the heading, the new-password form and a link back to log in. */
export default function ResetPasswordPage() {
  return (
    <>
      <h1>Choose a new password</h1>
      <p className="lead">Pick a strong password you have not used before.</p>
      {/* Suspense is required because the form reads ?token= via useSearchParams. */}
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
      <p className="alt">
        <Link href="/login">Back to log in</Link>
      </p>
    </>
  )
}
