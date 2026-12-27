"use client"

import type * as React from "react"
import type { ListingView } from "@linkcraft/contracts"

import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"

interface ListingFilterProps {
  listings: ListingView[]
  value: string
  onChange: () => void
}

export function ListingFilter({ listings, value, onChange }: ListingFilterProps) {
  const change = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const url = new URL(window.location.href)
    if (e.target.value) url.searchParams.set("listing", e.target.value)
    else url.searchParams.delete("listing")
    window.history.replaceState(null, "", url)
    onChange()
  }

  return (
    <div className="fld cv-filter">
      <Label htmlFor="cv-listing">Opportunity</Label>
      <Select id="cv-listing" value={value} onChange={change}>
        <option value="">All opportunities</option>
        {listings.map((l) => (
          <option key={l.id} value={l.id}>
            {l.title}
          </option>
        ))}
      </Select>
    </div>
  )
}
