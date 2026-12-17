import { Suspense } from "react"
import type { Metadata } from "next"

import { VerifyEmail } from "@/components/forms/verify-email"

export const metadata: Metadata = {
  title: "Verify email",
  description: "Verify your LinkCraft email address.",
}

export default function VerifyEmailPage() {
  return (
    <>
      <h1>Verify your email</h1>
      <Suspense>
        <VerifyEmail />
      </Suspense>
    </>
  )
}
