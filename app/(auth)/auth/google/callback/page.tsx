import { Suspense } from "react"
import type { Metadata } from "next"

import { AuthSplitShell } from "@/components/auth/auth-split-shell"
import { GoogleCallback } from "@/components/forms/google-callback"
import { Loader } from "@/components/ui/loader"

export const metadata: Metadata = {
  title: "Signing in…",
  description: "Completing Google sign-in to LinkCraft.",
}

export default function GoogleCallbackPage() {
  return (
    <AuthSplitShell>
      <h1>Signing you in</h1>
      <Suspense fallback={<Loader />}>
        <GoogleCallback />
      </Suspense>
    </AuthSplitShell>
  )
}
