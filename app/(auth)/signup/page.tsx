import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { SignupForm } from "@/components/forms/signup-form"

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create a free LinkCraft account. Choose one or more roles: member, freelancer, company or organizer.",
}

export default function SignupPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p className="lead">
        One account, one or more roles. You can add roles later.
      </p>
      <Suspense>
        <SignupForm />
      </Suspense>
      <p className="alt">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </>
  )
}
