import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { ResetPasswordForm } from "@/components/forms/reset-password-form"

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Choose a new password for your LinkCraft account.",
}

export default function ResetPasswordPage() {
  return (
    <>
      <h1>Choose a new password</h1>
      <p className="lead">Pick a strong password you have not used before.</p>
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
      <p className="alt">
        <Link href="/login">Back to log in</Link>
      </p>
    </>
  )
}
