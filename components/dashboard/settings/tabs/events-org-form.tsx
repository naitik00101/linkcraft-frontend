"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  CompanyEventsOrgSchema,
  type CompanyEventsOrgDto,
} from "@linkcraft/contracts"
import { useForm, type Path } from "react-hook-form"

import { errorMessage } from "@/lib/api/client"
import { placeOf } from "@/lib/utils"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { Icons } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"

interface EventsOrgFormProps {
  mode: "create" | "edit"
  company: string
  defaults: CompanyEventsOrgDto
  onSubmit: (dto: CompanyEventsOrgDto) => Promise<void>
}

export function EventsOrgForm({
  mode,
  company,
  defaults,
  onSubmit,
}: EventsOrgFormProps) {
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(CompanyEventsOrgSchema),
    defaultValues: defaults,
  })
  const create = mode === "create"
  const name = (watch("name") ?? "").trim()
  const [country, state, city] = watch(["country", "state", "city"])
  const byline = `“by ${name || "your events organization"} · ${company}”`

  const submit = handleSubmit(async (dto) => {
    if (
      create &&
      !window.confirm(
        `Create ${dto.name} as the events organization of ${company}? Its tools join your Company menu.`
      )
    )
      return
    setServerError(null)
    try {
      await onSubmit(dto)
      if (!create) reset(dto)
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<CompanyEventsOrgDto>, { message }))
      setServerError(errorMessage(error))
    }
  })

  return (
    <form className="stx-body" onSubmit={submit} noValidate>
      {create && (
        <div className="stx-notes">
          <div className="stx-note">
            <span className="k-tile k-tile-sm k-soft-orange" aria-hidden="true">
              <Icons.ticket size={15} />
            </span>
            <span className="stx-hd">
              <b>Events say who hosts them</b>
              <span className="stx-sub">{byline}</span>
            </span>
          </div>
          <div className="stx-note">
            <span className="k-tile k-tile-sm k-soft-green" aria-hidden="true">
              <Icons.building size={15} />
            </span>
            <span className="stx-hd">
              <b>Tools stay in one menu</b>
              <span className="stx-sub">
                {name
                  ? `An “${name} · events” section joins the Company menu`
                  : "An events section joins the Company menu"}
              </span>
            </span>
          </div>
        </div>
      )}
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}
      <div className="stx-grid">
        <FormField id="eo_name" label="Name" error={errors.name?.message}>
          <Input id="eo_name" autoComplete="organization" {...register("name")} />
        </FormField>
        <LocationSelect
          idPrefix="eo_loc"
          value={placeOf({ country, state, city })}
          onValueChange={(place) => {
            setValue("country", place.country, { shouldDirty: true })
            setValue("state", place.state, { shouldDirty: true })
            setValue("city", place.city, { shouldDirty: true })
          }}
        />
      </div>
      <FormField id="eo_about" label="About" error={errors.about?.message}>
        <Textarea id="eo_about" rows={2} {...register("about")} />
      </FormField>
      <div className="stx-foot">
        <span className="stx-sub">
          {create
            ? "No new role to learn. It works from your Company menu."
            : `Your events show ${byline}.`}
        </span>
        <Button type="submit" disabled={isSubmitting || (!create && !isDirty)}>
          {create && <Icons.plus size={16} />}
          {create
            ? isSubmitting
              ? "Creating…"
              : "Create events organization"
            : isSubmitting
              ? "Saving…"
              : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
