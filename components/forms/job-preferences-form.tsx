"use client"

import * as React from "react"
import {
  EMPLOYMENT_TYPES,
  NOTICE_PERIODS,
  WORK_MODES,
  type EmploymentType,
  type MyProfileView,
  type NoticePeriod,
  type WorkMode,
} from "@linkcraft/contracts"

import { EMPLOYMENT_TYPE_LABELS, NOTICE_PERIOD_LABELS, WORK_MODE_LABELS } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { cn, placeOf } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { JobRolePicker } from "@/components/forms/job-role-picker"
import { LocationSelect } from "@/components/forms/location-select"

export interface JobPreferencesFormProps {
  profile: MyProfileView
  idPrefix: string
  withLocation?: boolean
  submitLabel?: string
  onSaved: (profile: MyProfileView) => void
  children?: React.ReactNode
}

interface ChoiceGroupProps<T extends string> {
  legend: string
  options: readonly T[]
  labels: Record<T, string>
  value: T[]
  onChange: (next: T[]) => void
}

export function ChoiceGroup<T extends string>({ legend, options, labels, value, onChange }: ChoiceGroupProps<T>) {
  return (
    <fieldset className="fld jp-set">
      <legend className="lb">{legend}</legend>
      <div className="jp-chips">
        {options.map((option) => {
          const on = value.includes(option)
          return (
            <button
              key={option}
              type="button"
              className={cn("chip jp-chip", on && "on")}
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((v) => v !== option) : [...value, option])}
            >
              {labels[option]}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function JobPreferencesForm({
  profile,
  idPrefix,
  withLocation = false,
  submitLabel = "Save preferences",
  onSaved,
  children,
}: JobPreferencesFormProps) {
  const [jobRoles, setJobRoles] = React.useState<string[]>(profile.jobRoles)
  const [years, setYears] = React.useState(String(profile.yearsExperience))
  const [employmentTypes, setEmploymentTypes] = React.useState<EmploymentType[]>(profile.employmentTypes)
  const [workModes, setWorkModes] = React.useState<WorkMode[]>(profile.workModes)
  const [noticePeriod, setNoticePeriod] = React.useState<NoticePeriod | "">(profile.noticePeriod)
  const [place, setPlace] = React.useState(placeOf(profile))
  const [expectedPay, setExpectedPay] = React.useState(profile.expectedPay)
  const [rolesError, setRolesError] = React.useState<string | null>(null)
  const [yearsError, setYearsError] = React.useState<string | null>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const yearsExperience = Number(years)
    const nextRolesError = jobRoles.length ? null : "Pick at least one job role."
    const nextYearsError =
      years.trim() !== "" && Number.isInteger(yearsExperience) && yearsExperience >= 0 && yearsExperience <= 60
        ? null
        : "Enter whole years between 0 and 60."
    setRolesError(nextRolesError)
    setYearsError(nextYearsError)
    if (nextRolesError || nextYearsError) return

    setServerError(null)
    setSaving(true)
    try {
      const saved = await api.profiles.update({
        jobRoles,
        yearsExperience,
        employmentTypes,
        workModes,
        noticePeriod,
        expectedPay: expectedPay.trim(),
        ...(withLocation ? place : {}),
      })
      onSaved(saved)
    } catch (error) {
      if (!isReportedGlobally(error)) setServerError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const rolesId = `${idPrefix}-roles`
  const yearsId = `${idPrefix}-years`
  const noticeId = `${idPrefix}-notice`
  const payId = `${idPrefix}-pay`

  return (
    <form onSubmit={submit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}
      <FormField
        id={rolesId}
        label="Job roles you want"
        error={rolesError ?? undefined}
        hint="Pick up to 10. Browse by category or type to search every role."
      >
        <JobRolePicker
          id={rolesId}
          value={jobRoles}
          onChange={(next) => {
            setJobRoles(next)
            if (next.length) setRolesError(null)
          }}
          invalid={Boolean(rolesError)}
          describedBy={rolesError ? `${rolesId}-err` : `${rolesId}-hint`}
        />
      </FormField>

      <div className="lc-step-row2">
        <FormField id={yearsId} label="Total experience (years)" error={yearsError ?? undefined}>
          <Input
            id={yearsId}
            type="number"
            inputMode="numeric"
            min={0}
            max={60}
            step={1}
            value={years}
            onChange={(event) => setYears(event.target.value)}
          />
        </FormField>
        <FormField id={noticeId} label="Can start">
          <Select
            id={noticeId}
            value={noticePeriod}
            onChange={(event) => setNoticePeriod(event.target.value as NoticePeriod | "")}
          >
            <option value="">Not set</option>
            {NOTICE_PERIODS.map((p) => (
              <option key={p} value={p}>
                {NOTICE_PERIOD_LABELS[p]}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <FormField id={payId} label="Expected pay (optional)" hint="Only you see this. It helps us show jobs in your range.">
        <Input
          id={payId}
          value={expectedPay}
          maxLength={60}
          onChange={(event) => setExpectedPay(event.target.value)}
          placeholder="₹6–8 LPA or ₹40,000 a month"
        />
      </FormField>

      <ChoiceGroup
        legend="Employment type"
        options={EMPLOYMENT_TYPES}
        labels={EMPLOYMENT_TYPE_LABELS}
        value={employmentTypes}
        onChange={setEmploymentTypes}
      />
      <ChoiceGroup
        legend="Workplace"
        options={WORK_MODES}
        labels={WORK_MODE_LABELS}
        value={workModes}
        onChange={setWorkModes}
      />

      {withLocation && (
        <div className="lc-step-row2">
          <LocationSelect idPrefix={`${idPrefix}-loc`} value={place} onValueChange={setPlace} />
        </div>
      )}

      <div className="lc-step-actions">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </Button>
        {children}
      </div>
    </form>
  )
}
