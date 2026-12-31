import { Suspense } from "react"
import type { Metadata } from "next"

import { AuthSplitShell } from "@/components/auth/auth-split-shell"
import { VerifyEmail } from "@/components/forms/verify-email"
import { Loader } from "@/components/ui/loader"

export const metadata: Metadata = {
  title: "Verify email",
  description: "Enter the 6-digit verification code sent to your email.",
}

export default function VerifyEmailPage() {
  return (
    <AuthSplitShell>
      <h1>Verify your email</h1>
      <p className="lead">Enter the 6-digit code we sent to your inbox.</p>
      <Suspense fallback={<Loader />}>
        <VerifyEmail />
      </Suspense>
    </AuthSplitShell>
  )
}
