import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { AuthSplitShell } from "@/components/auth/auth-split-shell"
import { LoginForm } from "@/components/forms/login-form"
import { Loader } from "@/components/ui/loader"

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to LinkCraft to manage your profile, applications and workspaces.",
}

export default function LoginPage() {
  return (
    <AuthSplitShell>
      <h1>Welcome back</h1>
      <p className="lead">Log in to pick up where you left off.</p>
      <Suspense fallback={<Loader />}>
        <LoginForm />
      </Suspense>
      <p className="alt">
        New to LinkCraft? <Link href="/signup">Create an account</Link>
      </p>
    </AuthSplitShell>
  )
}
