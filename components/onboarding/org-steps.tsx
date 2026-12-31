"use client"

import * as React from "react"
import {
  EVENT_MODES,
  JOB_ROLE_CATEGORIES,
  ONBOARDING_MIN_ABOUT,
  ORG_SIZES,
  type EventMode,
  type OrgKind,
  type OrgSize,
} from "@linkcraft/contracts"

import { EVENT_CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { placeOf } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"
import { AboutField } from "@/components/onboarding/freelancer-steps"
import { SaveError } from "@/components/onboarding/member-steps"
import { useSave } from "@/components/onboarding/use-save"
import type { StepProps } from "@/components/onboarding/types"

const INDUSTRIES = JOB_ROLE_CATEGORIES.map((c) => c.name)
const SIZE_LABELS: Record<OrgSize, string> = {
  "1-10": "1–10 people",
  "11-50": "11–50 people",
  "51-200": "51–200 people",
  "201-1000": "201–1,000 people",
  "1000+": "1,000+ people",
}

interface OrgStepProps extends StepProps {
  kind: OrgKind
}

export function OrgPageStep({ kind, org, onOrg, next }: OrgStepProps) {
  const company = kind === "company"
  const categories: readonly string[] = company ? INDUSTRIES : EVENT_CATEGORIES
  const [name, setName] = React.useState(org?.name ?? "")
  const [category, setCategory] = React.useState(org?.category || categories[0])
  const [place, setPlace] = React.useState(placeOf(org))
  const [website, setWebsite] = React.useState(org?.website ?? "")
  const [about, setAbout] = React.useState(org?.about ?? "")
  const { saving, error, setError, run } = useSave()

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return setError(company ? "Enter your company name." : "Enter your organizer name.")
    if (!place.city) return setError("Pick your country, state and city.")
    if (about.trim().length < ONBOARDING_MIN_ABOUT) return setError(`Write at least ${ONBOARDING_MIN_ABOUT} characters about ${company ? "the company" : "your events"}.`)
    const fields = { name: name.trim(), category, ...place, website: website.trim(), about: about.trim() }
    void run(async () => {
      onOrg(org ? await api.orgs.update({ kind, ...fields }) : await api.orgs.create({ kind, ...fields, size: "", foundedYear: null }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <div className="lc-step-row2">
        <FormField id="ob-o-name" label={company ? "Company name" : "Organizer name"}>
          <Input id="ob-o-name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder={company ? "Northwind Labs" : "Pixel Events"} />
        </FormField>
        <FormField id="ob-o-cat" label={company ? "Industry" : "Events you run"}>
          <Select id="ob-o-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="lc-step-row2">
        <LocationSelect idPrefix="ob-o-loc" value={place} onValueChange={setPlace} />
      </div>
      <FormField id="ob-o-web" label="Website (optional)" hint="Needed later if you request a verified badge.">
        <Input id="ob-o-web" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" />
      </FormField>
      <AboutField
        id="ob-o-about"
        label={company ? "About the company" : "About your events"}
        value={about}
        onChange={setAbout}
        placeholder={company ? "What you build, who you serve and the people you hire." : "The events you run, how often, and the crew you usually need."}
      />
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}

export function OrgDetailsStep({ kind, org, onOrg, next }: OrgStepProps) {
  const [size, setSize] = React.useState<OrgSize | "">(org?.size ?? "")
  const [founded, setFounded] = React.useState(org?.foundedYear ? String(org.foundedYear) : "")
  const { saving, error, setError, run } = useSave()
  const verify = useSave()
  const [requested, setRequested] = React.useState(org?.trust === "pending")
  const thisYear = new Date().getFullYear()

  if (!org) return <p className="mut">Save your page in the step above first.</p>

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!size) return setError("Pick your team size.")
    const year = founded.trim() ? Number(founded) : null
    if (year !== null && (!Number.isInteger(year) || year < 1800 || year > thisYear)) return setError(`Enter a year between 1800 and ${thisYear}.`)
    void run(async () => {
      onOrg(await api.orgs.update({ kind, size, foundedYear: year }))
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error ?? verify.error} />
      <div className="lc-step-row2">
        <FormField id="ob-o-size" label="Team size">
          <Select id="ob-o-size" value={size} onChange={(e) => setSize(e.target.value as OrgSize | "")}>
            <option value="">Pick a size</option>
            {ORG_SIZES.map((s) => (
              <option key={s} value={s}>
                {SIZE_LABELS[s]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="ob-o-founded" label="Founded (optional)">
          <Input id="ob-o-founded" type="number" inputMode="numeric" min={1800} max={thisYear} value={founded} onChange={(e) => setFounded(e.target.value)} placeholder={String(thisYear - 3)} />
        </FormField>
      </div>
      <div className="dnote">
        {org.trust === "verified"
          ? "Your page is verified."
          : requested
            ? "Verification requested. An admin will review your page."
            : "Optional: ask for a verified badge. Verified pages get more applicants and trust."}
        {org.trust !== "verified" && !requested && (
          <>
            {" "}
            <Button
              type="button"
              variant="light"
              size="sm"
              disabled={verify.saving}
              onClick={() =>
                void verify.run(async () => {
                  await api.orgs.requestVerification(kind)
                  setRequested(true)
                  toast("Sent for review")
                })
              }
            >
              Request verification
            </Button>
          </>
        )}
      </div>
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save and continue"}
        </Button>
      </div>
    </form>
  )
}

const inAWeek = () => {
  const d = new Date(Date.now() + 7 * 86_400_000)
  d.setMinutes(0, 0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function OrganizerEventStep({ org, next }: StepProps) {
  const [title, setTitle] = React.useState("")
  const [about, setAbout] = React.useState("")
  const [startsAt, setStartsAt] = React.useState(inAWeek)
  const [mode, setMode] = React.useState<EventMode>("on-site")
  const [category, setCategory] = React.useState<string>(EVENT_CATEGORIES[0])
  const [needed, setNeeded] = React.useState("10")
  const [role, setRole] = React.useState("Event staff")
  const [pay, setPay] = React.useState("")
  const { saving, error, setError, run } = useSave()

  if (!org) return <p className="mut">Save your organizer page first.</p>

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const slots = Number(needed)
    if (!title.trim() || !about.trim()) return setError("Give the event a title and a short description.")
    if (!Number.isInteger(slots) || slots < 1) return setError("Enter how many people you need.")
    if (new Date(startsAt).getTime() <= Date.now()) return setError("Pick a start time in the future.")
    void run(async () => {
      await api.events.create({
        title: title.trim(),
        about: about.trim(),
        startsAt: new Date(startsAt),
        capacity: slots,
        mode,
        category,
        ...placeOf(org),
        venue: "",
        staffRoles: [{ role: role.trim() || "Event staff", slots, pay: pay.trim() }],
        schedule: [],
      })
      toast("Draft event saved. Publish it from Manage events.")
      next()
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <SaveError message={error} />
      <FormField id="ob-ev-t" label="Event title">
        <Input id="ob-ev-t" maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Startup Expo 2027" />
      </FormField>
      <div className="lc-step-row3">
        <FormField id="ob-ev-s" label="Starts">
          <Input id="ob-ev-s" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
        </FormField>
        <FormField id="ob-ev-m" label="Format">
          <Select id="ob-ev-m" value={mode} onChange={(e) => setMode(e.target.value as EventMode)}>
            {EVENT_MODES.map((m) => (
              <option key={m} value={m}>
                {m === "on-site" ? "On-site" : "Remote"}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="ob-ev-c" label="Category">
          <Select id="ob-ev-c" value={category} onChange={(e) => setCategory(e.target.value)}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="lc-step-row3">
        <FormField id="ob-ev-r" label="First paid role">
          <Input id="ob-ev-r" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Setup crew" />
        </FormField>
        <FormField id="ob-ev-n" label="People needed">
          <Input id="ob-ev-n" type="number" min={1} inputMode="numeric" value={needed} onChange={(e) => setNeeded(e.target.value)} />
        </FormField>
        <FormField id="ob-ev-p" label="Pay">
          <Input id="ob-ev-p" maxLength={80} value={pay} onChange={(e) => setPay(e.target.value)} placeholder="₹1,500 per shift" />
        </FormField>
      </div>
      <FormField id="ob-ev-a" label="What the crew will do">
        <Textarea id="ob-ev-a" rows={3} maxLength={5000} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Setup from 8am, guest check-in, breakdown after close." />
      </FormField>
      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save draft and continue"}
        </Button>
        <Button type="button" variant="light" onClick={next}>
          Skip for now
        </Button>
      </div>
    </form>
  )
}
