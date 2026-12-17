"use client"

import * as React from "react"

import { Select } from "@/components/ui/select"

export type Selection = Record<string, string[]>

export const toggleValue = (list: string[] = [], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

/** Sidebar shell. Collapses behind a toggle on small screens. */
export function FilterPanel({
  onReset,
  children,
}: {
  onReset: () => void
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <aside className={"fp" + (open ? " o" : "")} aria-label="Filters">
      <div className="top">
        <span>Filters</span>
        <button className="tog" type="button" onClick={() => setOpen(!open)}>
          {open ? "Hide filters" : "Show filters"}
        </button>
        <button type="button" onClick={onReset}>
          Clear all
        </button>
      </div>
      <div className="fbody">{children}</div>
    </aside>
  )
}

export function FilterGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <>
      <h4>{title}</h4>
      {children}
    </>
  )
}

interface CheckboxGroupProps {
  name: string
  options: { value: string; label?: string }[]
  selection: Selection
  onSelectionChange: (next: Selection) => void
}

export function CheckboxGroup({
  name,
  options,
  selection,
  onSelectionChange,
}: CheckboxGroupProps) {
  return (
    <>
      {options.map((o) => (
        <label key={o.value} className="cb">
          <input
            type="checkbox"
            checked={(selection[name] ?? []).includes(o.value)}
            onChange={() =>
              onSelectionChange({
                ...selection,
                [name]: toggleValue(selection[name], o.value),
              })
            }
          />
          {o.label ?? o.value}
        </label>
      ))}
    </>
  )
}

export function SelectFilter({
  label,
  value,
  onValueChange,
  options,
  anyLabel = "Anywhere",
}: {
  label: string
  value: string
  onValueChange: (v: string) => void
  options: string[]
  anyLabel?: string
}) {
  return (
    <Select
      aria-label={label}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
    >
      <option value="">{anyLabel}</option>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </Select>
  )
}

export function ResultsBar({
  count,
  hint,
  busy,
}: {
  count: number
  hint?: string
  busy?: boolean
}) {
  return (
    <div className="resbar">
      <span className="cnt" aria-live="polite">
        {busy ? "" : `${count} ${count === 1 ? "result" : "results"}`}
      </span>
      {hint && (
        <span className="mut" style={{ fontSize: 13 }}>
          {hint}
        </span>
      )}
    </div>
  )
}
