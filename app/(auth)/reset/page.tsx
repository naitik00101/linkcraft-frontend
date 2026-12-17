import type { Metadata } from "next"
import Link from "next/link"

import { ResetForm } from "@/components/forms/reset-form"

export const metadata: Metadata = {
  title: "Reset password",
  description: "Reset your LinkCraft password by email.",
}

export default function ResetPage() {
  return (
    <>
      <h1>Reset your password</h1>
      <p className="lead">Enter your email and we will send a reset link.</p>
      <ResetForm />
      <p className="alt">
        <Link href="/login">Back to log in</Link>
      </p>
    </>
  )
}
