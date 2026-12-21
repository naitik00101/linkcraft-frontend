"use client"

/**
 * Generic form built from a field list in the dashboard config, so new settings pages need no new component.
 */

import * as React from "react"

import type { Block, FieldDef } from "@/types/dashboard"
import { errorMessage } from "@/lib/api/client"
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
}

/** Form rendered from a field list. Calls `onSubmit` when given, otherwise only shows a toast. */
export function ConfigForm({
  title,
  fields,
  submitLabel = "Save changes",
  note,
  onSubmit,
}: ConfigFormProps) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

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
    try {
      // console.debug("[config-form] submitting", title, values)
      const message = await onSubmit(values)
      if (message) toast(message)
    } catch (err) {
      setError(errorMessage(err))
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
        <form onSubmit={submit}>
          <div className="frm2">
            {fields.map((f) => {
              const id = `f_${f.name}`
              // Location renders its own three labelled fields and a hidden input named f.name.
              if (f.type === "location")
                return (
                  <LocationSelect
                    key={f.name}
                    idPrefix={id}
                    name={f.name}
                    cityLabel={f.label}
                    defaultValue={f.value}
                    required={f.required}
                  />
                )
              return (
                <div key={f.name} className={cn("fld", f.full && "full")}>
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
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Saving…" : submitLabel}
          </Button>
        </form>
      </div>
    </div>
  )
}
