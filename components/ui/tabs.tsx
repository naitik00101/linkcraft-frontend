"use client"

import * as React from "react"

export interface PillTabOption<T extends string> {
  value: T
  label: string
}

interface PillTabsProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  options: PillTabOption<T>[]
  "aria-label": string
}

/** Segmented pill tabs (theme class `.ptabs`). Controlled. */
export function PillTabs<T extends string>({
  value,
  onValueChange,
  options,
  ...props
}: PillTabsProps<T>) {
  return (
    <div className="ptabs" role="group" aria-label={props["aria-label"]}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onValueChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
