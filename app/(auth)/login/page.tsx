/**
 * Login page shell; the form itself lives in components/forms/login-form.
 */

import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { LoginForm } from "@/components/forms/login-form"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to LinkCraft to manage your profile, applications and workspaces.",
}

export default function LoginPage() {
  return (
    <>
      <h1>Welcome back</h1>
      <p className="lead">Log in to your LinkCraft account.</p>
      {/* Suspense is required because the form reads ?next= via useSearchParams. */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="alt">
        New to LinkCraft? <Link href="/signup">Create an account</Link>
      </p>
    </>
  )
}
