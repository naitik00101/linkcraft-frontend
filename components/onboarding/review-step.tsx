"use client"

import * as React from "react"
import type { OnboardingGap, SignupRole } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/kit"
import { Icons } from "@/components/icons"
import { SaveError } from "@/components/onboarding/member-steps"
import { useSave } from "@/components/onboarding/use-save"
import type { StepProps } from "@/components/onboarding/types"

export interface FinishTarget {
  label: string
  href: string
}

interface ReviewStepProps extends StepProps {
  role: SignupRole
  gaps: OnboardingGap[]
  stepTitle: (step: OnboardingGap["step"]) => string
  openStep: (step: OnboardingGap["step"]) => void
  targets: FinishTarget[]
  onFinish: (href: string) => Promise<void>
}

export function ReviewStep({ role, gaps, stepTitle, openStep, targets, onFinish, profile, onProfile }: ReviewStepProps) {
  const { saving, error, run } = useSave()
  const listing = useSave()
  const ready = gaps.length === 0

  return (
    <div>
      <SaveError message={error ?? listing.error} />
      {ready ? (
        <p className="dnote ok">
          <Icons.check size={15} aria-hidden="true" /> Everything required is filled in. You can change any of it later in Settings.
        </p>
      ) : (
        <div className="dnote warn" role="status">
          <b>Still needed before your dashboard opens:</b>
          <ul className="ob-gaps">
            {gaps.map((gap) => (
              <li key={gap.label}>
                {gap.label}{" "}
                <button type="button" className="lnk" onClick={() => openStep(gap.step)}>
                  Go to {stepTitle(gap.step)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {role === "freelancer" && profile && (
        <div className="ob-public">
          <Switch
            label="List me in Find talent"
            checked={profile.isPublic}
            disabled={listing.saving}
            onChange={(checked) =>
              void listing.run(async () => {
                onProfile(await api.profiles.update({ isPublic: checked }))
                toast(checked ? "You are listed in Find talent" : "Your listing is paused")
              })
            }
          />
          <span>
            <b>List me in Find talent</b>
            <span className="mut"> Companies can find and invite you while this is on.</span>
          </span>
        </div>
      )}

      <div className="lc-step-actions">
        {targets.map((target, i) => (
          <Button
            key={target.href}
            type="button"
            variant={i === 0 ? "default" : "light"}
            disabled={!ready || saving}
            onClick={() => void run(() => onFinish(target.href))}
          >
            {saving ? "Finishing…" : target.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
