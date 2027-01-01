"use client"

import * as React from "react"
import { LANGUAGES, ONBOARDING_MIN_ABOUT, ONBOARDING_MIN_SKILLS, type Language } from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { placeOf } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"
import { ChoiceGroup } from "@/components/forms/job-preferences-form"
import { SaveError, SkillsField } from "@/components/onboarding/member-steps"
import { useSave } from "@/components/onboarding/use-save"
import type { StepProps } from "@/components/onboarding/types"

const LANGUAGE_LABELS = Object.fromEntries(LANGUAGES.map((l) => [l, l])) as Record<Language, string>
const MAX_SERVICES = 3

export function AboutField({ id, value, onChange, label, placeholder }: { id: string; value: string; onChange: (v: string) => void; label: string; placeholder: string }) {
  const length = value.trim().length
  return (
    <FormField
      id={id}
      label={label}
      hint={length >= ONBOARDING_MIN_ABOUT ? `${length} characters` : `${length} of ${ONBOARDING_MIN_ABOUT} characters minimum`}
    >
      <Textarea id={id} rows={4} maxLength={2000} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </FormField>
  )
}

export function FreelancerCraftStep({ profile, onProfile, next }: StepProps) {
  const [headline, setHeadline] = React.useState(profile?.headline ?? "")
  const [category, setCategory] = React.useState(profile?.category || CATEGORIES[0])
  const [availability, setAvailability] = React.useState(profile?.availability || AVAILABILITY[0])
  const [years, setYears] = React.useState(String(profile?.yearsExperience ?? 0))
  const [place, setPlace] = React.useState(placeOf(profile))
  const { saving, error, setError, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const yearsExperience = Number(years)
    if (!headline.trim()) return setError("Write a one-line headline.")
    if (!Number.isInteger(yearsExperience) || yearsExperience < 0 || yearsExperience > 60) return setError("Enter whole years between 0 and 60.")
    if (!place.city) return setError("Pick your country, state and city.")
    void run(async () => {
      onProfile(await api.profiles.update({ headline: headline.trim(), category, availability, yearsExperience, ...place }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <FormField id="ob-f-hl" label="Headline" hint="One line on what you do, shown on your card in Find talent.">
        <Input id="ob-f-hl" maxLength={120} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Product designer who builds in React" />
      </FormField>
      <div className="lc-step-row3">
        <FormField id="ob-f-cat" label="Category">
          <Select id="ob-f-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="ob-f-years" label="Experience (years)">
          <Input id="ob-f-years" type="number" min={0} max={60} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} />
        </FormField>
        <FormField id="ob-f-av" label="Availability">
          <Select id="ob-f-av" value={availability} onChange={(e) => setAvailability(e.target.value)}>
            {AVAILABILITY.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="lc-step-row2">
        <LocationSelect idPrefix="ob-f-loc" value={place} onValueChange={setPlace} />
      </div>
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}

export function FreelancerSkillsStep({ profile, onProfile, next }: StepProps) {
  const [skills, setSkills] = React.useState<string[]>(profile?.skills ?? [])
  const [rate, setRate] = React.useState(profile?.rate ?? "")
  const [about, setAbout] = React.useState(profile?.about ?? "")
  const [languages, setLanguages] = React.useState<Language[]>(profile?.languages ?? [])
  const [skillsError, setSkillsError] = React.useState<string | null>(null)
  const { saving, error, setError, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setSkillsError(skills.length < ONBOARDING_MIN_SKILLS ? `Add at least ${ONBOARDING_MIN_SKILLS} skills.` : null)
    if (skills.length < ONBOARDING_MIN_SKILLS) return
    if (!rate.trim()) return setError("Add your rate, for example ₹2,500 an hour.")
    if (about.trim().length < ONBOARDING_MIN_ABOUT) return setError(`Write at least ${ONBOARDING_MIN_ABOUT} characters about your work.`)
    void run(async () => {
      onProfile(await api.profiles.update({ skills, rate: rate.trim(), about: about.trim(), languages }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <SkillsField id="ob-f-skills" value={skills} onChange={setSkills} error={skillsError} />
      <div className="lc-step-row2">
        <FormField id="ob-f-rate" label="Rate" hint="Hourly, daily or per project. Shown on your profile.">
          <Input id="ob-f-rate" maxLength={50} value={rate} onChange={(e) => setRate(e.target.value)} placeholder="₹2,500 an hour" />
        </FormField>
      </div>
      <AboutField
        id="ob-f-about"
        label="About your work"
        value={about}
        onChange={setAbout}
        placeholder="Who you work with, what you deliver and how you work."
      />
      <ChoiceGroup legend="Languages you work in (optional)" options={LANGUAGES} labels={LANGUAGE_LABELS} value={languages} onChange={setLanguages} />
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}

interface ServiceRow {
  title: string
  price: string
  time: string
}

export function FreelancerServicesStep({ profile, onProfile, next }: StepProps) {
  const existing = profile?.services ?? []
  const shown = Math.min(existing.length, MAX_SERVICES)
  const [rows, setRows] = React.useState<ServiceRow[]>(shown ? existing.slice(0, shown) : [{ title: "", price: "", time: "" }])
  const { saving, error, setError, run } = useSave()

  const update = (index: number, patch: Partial<ServiceRow>) =>
    setRows((list) => list.map((row, i) => (i === index ? { ...row, ...patch } : row)))

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const filled = rows.map((r) => ({ title: r.title.trim(), price: r.price.trim(), time: r.time.trim() })).filter((r) => r.title || r.price || r.time)
    if (!filled.length) return setError("Add at least one service.")
    if (filled.some((r) => !r.title || !r.price || !r.time)) return setError("Give every service a name, a price and a delivery time.")
    void run(async () => {
      onProfile(await api.profiles.update({ services: [...filled, ...existing.slice(shown)] }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      {rows.map((row, i) => (
        <div key={i} className="lc-step-row3">
          <FormField id={`ob-f-svc-${i}`} label={`Service ${i + 1}`}>
            <Input id={`ob-f-svc-${i}`} maxLength={100} value={row.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Landing page design" />
          </FormField>
          <FormField id={`ob-f-svc-p-${i}`} label="Price">
            <Input id={`ob-f-svc-p-${i}`} maxLength={50} value={row.price} onChange={(e) => update(i, { price: e.target.value })} placeholder="₹25,000 fixed" />
          </FormField>
          <FormField id={`ob-f-svc-t-${i}`} label="Delivery time">
            <Input id={`ob-f-svc-t-${i}`} maxLength={50} value={row.time} onChange={(e) => update(i, { time: e.target.value })} placeholder="1 week" />
          </FormField>
        </div>
      ))}
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
        {rows.length < MAX_SERVICES && (
          <Button type="button" variant="light" onClick={() => setRows((list) => [...list, { title: "", price: "", time: "" }])}>
            Add another service
          </Button>
        )}
      </div>
    </form>
  )
}

export function FreelancerPortfolioStep({ profile, onProfile, next }: StepProps) {
  const first = profile?.projects[0]
  const [title, setTitle] = React.useState(first?.title ?? "")
  const [desc, setDesc] = React.useState(first?.desc ?? "")
  const [image, setImage] = React.useState(first?.image ?? "")
  const [site, setSite] = React.useState(profile?.links[0] ?? "")
  const [social, setSocial] = React.useState(profile?.links[1] ?? "")
  const { saving, error, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const rest = profile?.projects.slice(first ? 1 : 0) ?? []
    const links = [...new Set([site.trim(), social.trim(), ...(profile?.links.slice(2) ?? [])].filter(Boolean))]
    void run(async () => {
      onProfile(
        await api.profiles.update({
          projects: title.trim() ? [{ title: title.trim(), desc: desc.trim(), image: image.trim() }, ...rest] : rest,
          links,
        })
      )
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <div className="lc-step-row2">
        <FormField id="ob-f-pj" label="Project title">
          <Input id="ob-f-pj" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Fintech app rebrand" />
        </FormField>
        <FormField id="ob-f-pj-img" label="Cover image link" hint="An https:// image link.">
          <Input id="ob-f-pj-img" type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" />
        </FormField>
      </div>
      <FormField id="ob-f-pj-d" label="What you did">
        <Textarea id="ob-f-pj-d" rows={2} maxLength={500} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Brand, UI and a design system for a payments app." />
      </FormField>
      <div className="lc-step-row2">
        <FormField id="ob-f-site" label="Website or portfolio">
          <Input id="ob-f-site" type="url" value={site} onChange={(e) => setSite(e.target.value)} placeholder="https://you.design" />
        </FormField>
        <FormField id="ob-f-social" label="LinkedIn, GitHub or Behance">
          <Input id="ob-f-social" type="url" value={social} onChange={(e) => setSocial(e.target.value)} placeholder="https://github.com/you" />
        </FormField>
      </div>
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
        <Button type="button" variant="light" onClick={next}>
          Skip for now
        </Button>
      </div>
    </form>
  )
}
