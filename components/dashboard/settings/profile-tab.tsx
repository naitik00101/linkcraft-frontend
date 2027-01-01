"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  UpdateProfileSchema,
  type AuthUser,
  type MyProfileView,
} from "@linkcraft/contracts"
import { useForm } from "react-hook-form"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { placeOf } from "@/lib/utils"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { toast } from "@/hooks/use-toast"
import { useApi } from "@/hooks/use-api"
import { useEngagement } from "@/components/engagement-provider"
import { RoleIcon } from "@/components/kit"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { JobPreferencesForm } from "@/components/forms/job-preferences-form"
import { LocationSelect } from "@/components/forms/location-select"
import { SettingsCard } from "@/components/dashboard/settings/tabs/settings-card"
import { TabState } from "@/components/dashboard/settings/tabs/tab-state"

export interface ProfileTabProps {
  user: AuthUser
}

const BasicsSchema = UpdateProfileSchema.pick({
  headline: true,
  country: true,
  state: true,
  city: true,
  about: true,
  phone: true,
})

const ROLE_PAGES = [
  { role: "freelancer", label: "Profile and portfolio", href: "/dashboard/freelancer/profile" },
  { role: "company", label: "Company page", href: "/dashboard/company/profile" },
  { role: "organizer", label: "Organizer page", href: "/dashboard/organizer/profile" },
] as const

function BasicsForm({ profile }: { profile: MyProfileView }) {
  const [serverError, setServerError] = React.useState<string | null>(null)
  const { markPhone } = useEngagement()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(BasicsSchema),
    defaultValues: {
      headline: profile.headline,
      ...placeOf(profile),
      about: profile.about,
      phone: profile.phone,
    },
  })

  const [country, state, city] = watch(["country", "state", "city"])

  const submit = handleSubmit(async (dto) => {
    setServerError(null)
    try {
      const next = await api.profiles.update(dto)
      reset({ headline: next.headline, ...placeOf(next), about: next.about, phone: next.phone })
      if (next.phone) markPhone()
      toast("Profile saved")
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Parameters<typeof setError>[0], { message }))
      setServerError(errorMessage(error))
    }
  })

  return (
    <form className="stx-body" onSubmit={submit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}
      <div className="stx-grid">
        <FormField id="pf_headline" label="Headline" error={errors.headline?.message}>
          <Input id="pf_headline" {...register("headline")} />
        </FormField>
        <LocationSelect
          idPrefix="pf_loc"
          value={placeOf({ country, state, city })}
          onValueChange={(place) => {
            setValue("country", place.country, { shouldDirty: true })
            setValue("state", place.state, { shouldDirty: true })
            setValue("city", place.city, { shouldDirty: true })
          }}
        />
      </div>
      <FormField id="pf_about" label="About" error={errors.about?.message}>
        <Textarea id="pf_about" rows={4} {...register("about")} />
      </FormField>
      <FormField
        id="pf_phone"
        label="Phone"
        hint="Shared only with a team that shortlists you, or with crew you confirm for an event."
        error={errors.phone?.message}
      >
        <Input id="pf_phone" type="tel" autoComplete="tel" inputMode="tel" {...register("phone")} />
      </FormField>
      <div className="stx-foot">
        <span className="stx-sub">Shown on your profile in every role.</span>
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

export function ProfileTab({ user }: ProfileTabProps) {
  const { data, error, loading, reload } = useApi(
    () => api.profiles.mine(),
    [user.id]
  )
  const roles = new Set(user.roles)
  const pages = ROLE_PAGES.filter((p) => roles.has(p.role))
  const seeksWork = roles.has("member") || roles.has("freelancer")

  return (
    <div className="stx-stack">
      <SettingsCard title="Account" sub="Your name and email come from your login.">
        <dl className="stx-body stx-dl">
          <div>
            <dt>Name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </SettingsCard>

      <SettingsCard title="Profile basics" sub="Headline, location, a short about and your contact phone.">
        {data ? (
          <BasicsForm key={data.id} profile={data} />
        ) : (
          <div className="stx-body">
            <TabState error={loading ? null : error} onRetry={reload} />
          </div>
        )}
      </SettingsCard>

      {seeksWork && data && (
        <SettingsCard
          title="Job preferences"
          sub="Roles you want, experience, work type and when you can start. Jobs for you matches on these."
        >
          <div className="stx-body">
            <JobPreferencesForm
              key={data.id}
              profile={data}
              idPrefix="pf-pref"
              onSaved={() => toast("Job preferences saved")}
            />
          </div>
        </SettingsCard>
      )}

      {pages.length > 0 && (
        <SettingsCard title="Role pages" sub="Edit the page each role shows.">
          <div className="stx-body stx-links">
            {pages.map((p) => (
              <Link key={p.role} className="stx-mi" href={p.href}>
                <RoleIcon role={p.role} />
                {p.label}
              </Link>
            ))}
          </div>
        </SettingsCard>
      )}
    </div>
  )
}
