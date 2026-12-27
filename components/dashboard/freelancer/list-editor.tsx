"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { useProfileSave } from "./use-profile-save"

type Row = Record<string, string>

export interface ListField<T extends Row> {
  key: keyof T & string
  label: string
  placeholder?: string
  multiline?: boolean
}

export interface ListEditorProps<T extends Row> {
  name: "projects" | "services" | "experience"
  title: string
  noun: string
  items: T[]
  fields: ListField<T>[]
  max: number
  saveLabel: string
  savedMessage: string
  onSaved: () => void
  preview?: (item: T) => React.ReactNode
}

export function ListEditor<T extends Row>({
  name,
  title,
  noun,
  items,
  fields,
  max,
  saveLabel,
  savedMessage,
  onSaved,
  preview,
}: ListEditorProps<T>) {
  const [rows, setRows] = React.useState<T[]>(items)
  const { busy, errors, save } = useProfileSave(onSaved)
  const blank = React.useMemo(
    () => Object.fromEntries(fields.map((f) => [f.key, ""])) as T,
    [fields]
  )

  const update = (index: number, key: keyof T & string, value: string) =>
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <span className="fv-count">
          {rows.length} of {max}
        </span>
      </CardHeader>
      <CardContent padded>
        <form
          className="fv-list"
          onSubmit={(e) => {
            e.preventDefault()
            void save({ [name]: rows }, savedMessage)
          }}
        >
          {rows.length === 0 && <p className="fv-empty">No {noun}s yet. Add your first one.</p>}
          {rows.map((row, index) => (
            <fieldset className="fv-item" key={index} disabled={busy}>
              <legend className="sr-only">
                {noun} {index + 1}
              </legend>
              {preview && <div className="fv-preview">{preview(row)}</div>}
              <div className="fv-fields">
                {fields.map((f) => {
                  const id = `${name}-${index}-${f.key}`
                  const Control = f.multiline ? Textarea : Input
                  return (
                    <FormField
                      key={f.key}
                      id={id}
                      label={f.label}
                      error={errors[`${name}.${index}.${f.key}`]}
                      className={f.multiline ? "fv-full" : undefined}
                    >
                      <Control
                        id={id}
                        value={row[f.key]}
                        placeholder={f.placeholder}
                        onChange={(e) => update(index, f.key, e.target.value)}
                      />
                    </FormField>
                  )
                })}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="fv-remove"
                onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}
              >
                Remove {noun}
              </Button>
            </fieldset>
          ))}
          {errors[name] && (
            <p className="err" role="alert">
              {errors[name]}
            </p>
          )}
          <div className="fv-foot">
            <Button
              variant="light"
              disabled={busy || rows.length >= max}
              onClick={() => setRows((prev) => [...prev, blank])}
            >
              Add {noun}
            </Button>
            <span className="fv-count">
              {max - rows.length} more {max - rows.length === 1 ? "spot" : "spots"}
            </span>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : saveLabel}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
