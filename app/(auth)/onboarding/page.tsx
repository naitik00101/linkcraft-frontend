/**
 * /onboarding page: 3-step profile setup shown after email verification.
 *
 * Server component shell (heading + metadata). Interactive steps live in OnboardingWizard.
 * Flow: /verify-email → /onboarding → OnboardingWizard → api.profiles.updateMe → /dashboard
 */

import type { Metadata } from "next"

import { OnboardingWizard } from "@/components/forms/onboarding-wizard"

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Set up your LinkCraft profile in three quick steps.",
}

/** Renders the onboarding heading and the 3-step client wizard. */
export default function OnboardingPage() {
  return (
    <>
      <h1>Set up your profile</h1>
      <p className="lead">Three quick steps so people know what you do.</p>
      <OnboardingWizard />
    </>
  )
}
