/**
 * /reset page: step 1 of "forgot password". The user types their email and we send a reset link.
 *
 * Server component shell; ResetForm (client) handles typing, validation and the request.
 * Flow: ResetForm → authApi.forgotPassword(email) → email with link → /reset-password?token=...
 * No Suspense here because ResetForm does not read URL search params.
 */

import type { Metadata } from "next"
import Link from "next/link"

import { ResetForm } from "@/components/forms/reset-form"

export const metadata: Metadata = {
  title: "Reset password",
  description: "Reset your LinkCraft password by email.",
}

/** Renders the heading, the email form and a link back to log in. */
export default function ResetPage() {
  return (
    <>
      <h1>Reset your password</h1>
      <p className="lead">Enter your email and we will send a reset link.</p>
      <ResetForm />
      <p className="alt">
        <Link href="/login">Back to log in</Link>
      </p>
    </>
  )
}
