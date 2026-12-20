/**
 * /signup page: create a new LinkCraft account.
 *
 * Server component shell; SignupForm (client) owns the inputs, role picker and submit.
 * Flow: SignupForm → authApi.signUp({ name, email, password, roles }) → "check your email" screen → emailed link → /verify-email
 * Links like /signup?role=company pre-select a role in the form.
 */

import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { SignupForm } from "@/components/forms/signup-form"

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create a free LinkCraft account. Choose one or more roles: member, freelancer, company or organizer.",
}

/** Renders the heading, the signup form and a link to log in instead. */
export default function SignupPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p className="lead">
        One account, one or more roles. You can add roles later.
      </p>
      {/* Suspense is required because the form reads ?role= and ?next= via useSearchParams. */}
      <Suspense>
        <SignupForm />
      </Suspense>
      <p className="alt">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </>
  )
}
