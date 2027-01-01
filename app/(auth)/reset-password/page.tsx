import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { AuthSplitShell } from "@/components/auth/auth-split-shell"
import { ResetPasswordForm } from "@/components/forms/reset-password-form"
import { Loader } from "@/components/ui/loader"

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Choose a new password for your LinkCraft account.",
}

export default function ResetPasswordPage() {
  return (
    <AuthSplitShell>
      <h1>Choose a new password</h1>
      <p className="lead">Pick a strong password you have not used before.</p>
      <Suspense fallback={<Loader />}>
        <ResetPasswordForm />
      </Suspense>
      <p className="alt">
        <Link href="/login">Back to log in</Link>
      </p>
    </AuthSplitShell>
  )
}
