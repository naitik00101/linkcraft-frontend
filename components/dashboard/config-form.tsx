"use client"

/**
 * Generic form built from a field list in the dashboard config, so new settings pages need no new component.
 */

import * as React from "react"

import type { Block, FieldDef } from "@/types/dashboard"
import { ApiError, errorMessage } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"

type FormBlock = Extract<Block, { type: "form" }>

interface ConfigFormProps {
  title: string
  fields: FieldDef[]
  submitLabel?: string
  note?: string
  onSubmit?: FormBlock["onSubmit"]
  resetOnSuccess?: boolean
}

/** Form rendered from a field list. Calls `onSubmit` when given, otherwise only shows a toast. */
export function ConfigForm({
  title,
  fields,
  submitLabel = "Save changes",
  note,
  onSubmit,
  resetOnSuccess,
}: ConfigFormProps) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  // API validation messages by field name, shown under the field they belong to.
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})
  // A new key remounts the form, which empties every field, the location dropdowns included.
  const [version, setVersion] = React.useState(0)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Forms without a handler are placeholders; say so instead of pretending data was stored.
    if (!onSubmit) return toast("Saved. This is a preview, so nothing was stored.")
    // Fields are uncontrolled, so read them from FormData; values are always strings (files are not supported).
    const values = Object.fromEntries(
      Array.from(new FormData(e.currentTarget), ([k, v]) => [k, String(v)])
    )
    setBusy(true)
    setError(null)
    setFieldErrors({})
    try {
      // console.debug("[config-form] submitting", title, values)
      const message = await onSubmit(values)
      if (message) toast(message)
      if (resetOnSuccess) setVersion((v) => v + 1)
    } catch (err) {
      const issues = err instanceof ApiError ? err.fieldErrors : []
      const shown = issues.filter((i) => fields.some((f) => f.name === i.path))
      setFieldErrors(Object.fromEntries(shown.map((i) => [i.path, i.message])))
      // A problem in a field this form shows under another name (e.g. one staff role line) goes below the form.
      setError(issues.find((i) => !shown.includes(i))?.message ?? errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="dp">
      <div className="dph">
        <h3>{title}</h3>
      </div>
      <div className="dpb">
        <form key={version} onSubmit={submit}>
          <div className="frm2">
            {fields.map((f) => {
              const id = `f_${f.name}`
              // Location renders its own three labelled fields and submits country, state and city.
              if (f.type === "location")
                return (
                  <LocationSelect
                    key={f.name}
                    idPrefix={id}
                    defaultValue={f.place}
                    submitted
                  />
                )
              return (
                <div key={f.name} className={cn("fld", f.full && "full", fieldErrors[f.name] && "bad")}>
                  <Label htmlFor={id}>{f.label}</Label>
                  {f.type === "select" ? (
                    <Select id={id} name={f.name} defaultValue={f.value} required={f.required}>
                      {f.options?.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  ) : f.type === "textarea" ? (
                    <Textarea id={id} name={f.name} defaultValue={f.value} required={f.required} />
                  ) : (
                    <Input
                      id={id}
                      name={f.name}
                      type={f.type ?? "text"}
                      defaultValue={f.value}
                      required={f.required}
                    />
                  )}
                  {fieldErrors[f.name] && (
                    <span className="err" role="alert">
                      {fieldErrors[f.name]}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          {note && (
            <p className="mut" style={{ fontSize: 13, marginBottom: 14 }}>
              {note}
            </p>
          )}
          {error && (
            <p className="err" role="alert" style={{ marginBottom: 10 }}>
              {error}
            </p>
          )}
          <Button type="submit" size="lg" loading={busy}>
            {busy ? "Saving…" : submitLabel}
          </Button>
        </form>
      </div>
    </div>
  )
}
