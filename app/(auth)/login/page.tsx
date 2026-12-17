/**
 * Login page shell; the form itself lives in components/forms/login-form.
 *
 * Route: /login (inside the (auth) layout).
 * Server component: only the heading, metadata and links. LoginForm is a client
 * component because it handles typing, submit and the redirect after sign-in.
 * Flow: LoginForm → useAuth().signIn → session cookie → router goes to ?next= or /dashboard/<first role>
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

/** Renders the heading, the login form and a link to sign up instead. */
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
