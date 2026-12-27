import type { Metadata } from "next"

import { OnboardingWizard } from "@/components/forms/onboarding-wizard"

export const metadata: Metadata = {
  title: "Set up your workspace",
  description: "Complete three quick steps for your LinkCraft role.",
}

export default function OnboardingPage() {
  return <OnboardingWizard />
}
