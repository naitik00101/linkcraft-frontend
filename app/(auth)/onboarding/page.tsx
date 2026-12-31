import { Suspense } from "react"
import type { Metadata } from "next"

import { OnboardingWizard } from "@/components/forms/onboarding-wizard"

export const metadata: Metadata = {
  title: "Set up your workspace",
  description: "Set up your LinkCraft role before opening your dashboard.",
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingWizard />
    </Suspense>
  )
}
