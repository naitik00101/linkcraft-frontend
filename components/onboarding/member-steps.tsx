"use client"

import * as React from "react"
import { LANGUAGES, ONBOARDING_MIN_SKILLS, type Language } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { placeOf } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"
import { ChoiceGroup, JobPreferencesForm } from "@/components/forms/job-preferences-form"
import { TagInput } from "@/components/forms/tag-input"
import { useSave } from "@/components/onboarding/use-save"
import type { StepProps } from "@/components/onboarding/types"

const LANGUAGE_LABELS = Object.fromEntries(LANGUAGES.map((l) => [l, l])) as Record<Language, string>

export function SaveError({ message }: { message: string | null }) {
  return message ? (
    <p className="form-err" role="alert">
      {message}
    </p>
  ) : null
}

export function MemberAboutStep({ profile, onProfile, next }: StepProps) {
  const [place, setPlace] = React.useState(placeOf(profile))
  const [phone, setPhone] = React.useState(profile?.phone ?? "")
  const [languages, setLanguages] = React.useState<Language[]>(profile?.languages ?? [])
  const { saving, error, setError, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!place.city) return setError("Pick your country, state and city.")
    void run(async () => {
      onProfile(await api.profiles.update({ ...place, phone: phone.trim(), languages }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <div className="lc-step-row2">
        <LocationSelect idPrefix="ob-m-loc" value={place} onValueChange={setPlace} />
      </div>
      <div className="lc-step-row2">
        <FormField id="ob-m-phone" label="Phone (optional)" hint="Shared only with a team once they shortlist you. You can also add it when you first apply.">
          <Input
            id="ob-m-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
          />
        </FormField>
      </div>
      <ChoiceGroup
        legend="Languages you speak (optional)"
        options={LANGUAGES}
        labels={LANGUAGE_LABELS}
        value={languages}
        onChange={setLanguages}
      />
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}

export function MemberPreferencesStep({ profile, onProfile, next }: StepProps) {
  if (!profile) return null
  return (
    <JobPreferencesForm
      profile={profile}
      idPrefix="ob-m-pref"
      submitLabel="Save and continue"
      onSaved={(saved) => {
        onProfile(saved)
        next()
      }}
    />
  )
}

export function SkillsField({
  id,
  value,
  onChange,
  error,
}: {
  id: string
  value: string[]
  onChange: (skills: string[]) => void
  error: string | null
}) {
  return (
    <FormField
      id={id}
      label={`Skills (at least ${ONBOARDING_MIN_SKILLS})`}
      error={error ?? undefined}
      hint="Press Enter or a comma after each skill. Teams search by these."
    >
      <TagInput
        id={id}
        value={value}
        onChange={onChange}
        placeholder="Figma, Customer support, Excel"
        invalid={Boolean(error)}
        describedBy={error ? `${id}-err` : `${id}-hint`}
      />
    </FormField>
  )
}

export function MemberSkillsStep({ profile, onProfile, next }: StepProps) {
  const latest = profile?.experience[0]
  const [skills, setSkills] = React.useState<string[]>(profile?.skills ?? [])
  const [about, setAbout] = React.useState(profile?.about ?? "")
  const [role, setRole] = React.useState(latest?.role ?? "")
  const [company, setCompany] = React.useState(latest?.org ?? "")
  const [when, setWhen] = React.useState(latest?.when ?? "")
  const [link, setLink] = React.useState(profile?.links[0] ?? "")
  const [skillsError, setSkillsError] = React.useState<string | null>(null)
  const { saving, error, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (skills.length < ONBOARDING_MIN_SKILLS) {
      setSkillsError(`Add at least ${ONBOARDING_MIN_SKILLS} skills.`)
      return
    }
    setSkillsError(null)
    const rest = profile?.experience.slice(1) ?? []
    const otherLinks = (profile?.links ?? []).filter((l) => l !== profile?.links[0])
    void run(async () => {
      onProfile(
        await api.profiles.update({
          skills,
          about: about.trim(),
          experience: role.trim() ? [{ role: role.trim(), org: company.trim(), when: when.trim() }, ...rest] : rest,
          links: link.trim() ? [link.trim(), ...otherLinks.filter((l) => l !== link.trim())] : otherLinks,
        })
      )
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <SkillsField id="ob-m-skills" value={skills} onChange={setSkills} error={skillsError} />
      <FormField id="ob-m-about" label="Short bio (optional)">
        <Textarea
          id="ob-m-about"
          rows={3}
          maxLength={2000}
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          placeholder="What you are good at and the work you want next."
        />
      </FormField>
      <span className="lb">Latest work (optional)</span>
      <div className="lc-step-row3">
        <FormField id="ob-m-exp-role" label="Role">
          <Input id="ob-m-exp-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Support executive" />
        </FormField>
        <FormField id="ob-m-exp-org" label="Company">
          <Input id="ob-m-exp-org" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Retail" />
        </FormField>
        <FormField id="ob-m-exp-when" label="How long">
          <Input id="ob-m-exp-when" value={when} onChange={(e) => setWhen(e.target.value)} placeholder="2 years" />
        </FormField>
      </div>
      <FormField id="ob-m-link" label="Resume, portfolio or LinkedIn link (optional)">
        <Input
          id="ob-m-link"
          type="url"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://linkedin.com/in/you"
        />
      </FormField>
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}
