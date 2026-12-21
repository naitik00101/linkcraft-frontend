"use client"

/**
 * Three-step onboarding wizard for newly verified users.
 *
 * Step 1: Role / intent selection (member, freelancer, company, organizer).
 * Step 2: Headline, city, and short bio (mapped to `about`).
 * Step 3: Skills (comma-separated) and availability.
 *
 * Submits via `api.profiles.updateMe` and redirects to `/dashboard`.
 * Users can also skip directly to `/dashboard` at any step.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { SignupRole, UpdateProfileDto } from "@linkcraft/contracts"

import { AVAILABILITY, CITIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

const INTENTS: { value: SignupRole; label: string }[] = [
  { value: "member", label: "Find work or events" },
  { value: "freelancer", label: "Offer freelance services" },
  { value: "company", label: "Hire or build a team" },
  { value: "organizer", label: "Organize events" },
]

type Step = 1 | 2 | 3

interface OnboardingState {
  intent: SignupRole
  headline: string
  city: string
  bio: string
  skills: string
  availability: string
  isPublic: boolean
}

const resolveIntent = (roles?: string[]): SignupRole =>
  roles?.find(
    (r): r is SignupRole =>
      r === "member" ||
      r === "freelancer" ||
      r === "company" ||
      r === "organizer"
  ) ?? "member"

export function OnboardingWizard() {
  const router = useRouter()
  const { user, refreshUser } = useAuth()
  const [step, setStep] = React.useState<Step>(1)
  const [submitting, setSubmitting] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const intentChanged = React.useRef(false)
  const [form, setForm] = React.useState<OnboardingState>({
    intent: resolveIntent(user?.roles),
    headline: "",
    city: "",
    bio: "",
    skills: "",
    availability: "",
    isPublic: true,
  })

  React.useEffect(() => {
    if (!user || intentChanged.current) return
    const nextIntent = resolveIntent(user.roles)
    setForm((prev) =>
      prev.intent === nextIntent ? prev : { ...prev, intent: nextIntent }
    )
  }, [user])

  const updateField = <K extends keyof OnboardingState>(
    key: K,
    value: OnboardingState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (step < 3) {
      setStep((prev) => (prev + 1) as Step)
      return
    }

    setServerError(null)
    setSubmitting(true)
    try {
      // Add the chosen role if the signed-in account does not already have it.
      if (!user || !user.roles.includes(form.intent)) {
        await api.profiles.addRole(form.intent)
      }

      const skills = form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)

      const payload: UpdateProfileDto = {
        headline: form.headline.trim(),
        city: form.city,
        about: form.bio.trim(),
        skills,
        availability: form.availability,
        ...(form.intent === "freelancer" ? { isPublic: form.isPublic } : {}),
      }

      await api.profiles.updateMe(payload)
      await refreshUser()
      toast("Profile saved")
      router.replace(`/dashboard/${form.intent}`)
    } catch (error) {
      if (!isReportedGlobally(error)) {
        setServerError(errorMessage(error))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="lead">Step {step} of 3</p>

      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}

      {step === 1 && (
        <div className="fld">
          <span className="lb">What brings you to LinkCraft?</span>
          <div className="rolepick">
            {INTENTS.map((item) => (
              <label key={item.value}>
                <input
                  type="radio"
                  name="intent"
                  value={item.value}
                  checked={form.intent === item.value}
                  onChange={() => {
                    intentChanged.current = true
                    updateField("intent", item.value)
                  }}
                />
                {item.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <>
          <FormField
            id="ob-headline"
            label="Headline"
            hint="A short one-liner, e.g. Full-stack engineer or Event producer."
          >
            <Input
              id="ob-headline"
              value={form.headline}
              onChange={(e) => updateField("headline", e.target.value)}
              placeholder="Product designer & frontend engineer"
            />
          </FormField>

          <FormField id="ob-city" label="City">
            <Select
              id="ob-city"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
            >
              <option value="">Select a city</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField id="ob-bio" label="Short bio">
            <Textarea
              id="ob-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => updateField("bio", e.target.value)}
              placeholder="Tell others a bit about your background and what you are looking for."
            />
          </FormField>
        </>
      )}

      {step === 3 && (
        <>
          <FormField
            id="ob-skills"
            label="Skills"
            hint="Separate skills with commas, e.g. React, TypeScript, UI Design."
          >
            <Input
              id="ob-skills"
              value={form.skills}
              onChange={(e) => updateField("skills", e.target.value)}
              placeholder="React, TypeScript, Node.js"
            />
          </FormField>

          <FormField id="ob-availability" label="Availability">
            <Select
              id="ob-availability"
              value={form.availability}
              onChange={(e) => updateField("availability", e.target.value)}
            >
              <option value="">Select availability</option>
              {AVAILABILITY.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FormField>

          {form.intent === "freelancer" && (
            <label className="chk">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => updateField("isPublic", e.target.checked)}
              />
              <span>List my profile in the Freelancers directory</span>
            </label>
          )}
        </>
      )}

      <div className="acts">
        {step > 1 && (
          <Button
            type="button"
            variant="light"
            onClick={() => setStep((prev) => (prev - 1) as Step)}
            disabled={submitting}
          >
            Back
          </Button>
        )}
        <Button type="submit" size="lg" disabled={submitting}>
          {step < 3
            ? "Continue"
            : submitting
              ? "Saving…"
              : "Finish setup"}
        </Button>
      </div>

      <p className="alt">
        <Link className="lnk" href="/dashboard">
          Skip to dashboard
        </Link>
      </p>
    </form>
  )
}
