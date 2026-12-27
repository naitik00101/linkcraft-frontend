import { Suspense } from "react"
import type { Metadata } from "next"

import { SignupForm } from "@/components/forms/signup-form"

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create a free LinkCraft account. Pick your first role and add more any time in Settings.",
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  )
}
