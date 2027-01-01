"use client"

/**
 * Cascading Country → State → City picker, used by every form and filter that asks for a place.
 *
 * Data: @countrystatecity/countries-browser fetches small JSON files from jsDelivr only when needed
 * (the country list once, then one file per chosen country and one per chosen state) and keeps them
 * in memory, so no location data ships in the JS bundle. next.config.mjs allows cdn.jsdelivr.net in
 * connect-src for this. Data licence: ODbL, credited on /legal.
 *
 * The value is the three names ("India", "Maharashtra", "Pune"), which is what the API stores and filters on.
 * Any level can be left empty: a filter may stop at the country, and profiles saved before country and state
 * existed only have a city. Such a city stays selected until the user picks another place.
 *
 * Fallbacks: a country without states lists its cities directly; when a list is not available (no data, or the
 * CDN could not be reached) that level becomes a text box, so the user is never stuck.
 *
 * Flow: country → getStatesOfCountry → state → getCitiesOfState → city → onValueChange / hidden inputs
 */

import * as React from "react"
import type { LocationView } from "@linkcraft/contracts"
import {
  getCitiesOfState,
  getCountries,
  getStatesOfCountry,
} from "@countrystatecity/countries-browser"

import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

export const NO_LOCATION: LocationView = { country: "", state: "", city: "" }

interface Option {
  code: string
  name: string
}

/** idle = the level above is not chosen yet, empty = loaded but no rows (or the request failed). */
type Status = "idle" | "loading" | "ready" | "empty"
interface Level {
  status: Status
  items: Option[]
}

interface LocationSelectProps {
  /** Prefix for the control ids, e.g. "ob" gives ob-country, ob-state and ob-city. */
  idPrefix: string
  /** "field": three labelled form fields. "filter": compact stacked selects for a filter sidebar. */
  variant?: "field" | "filter"
  /** Controlled place. Leave undefined and use defaultValue for uncontrolled forms. */
  value?: LocationView
  /** Starting place when uncontrolled, e.g. the saved one on an edit form. */
  defaultValue?: LocationView
  onValueChange?: (next: LocationView) => void
  /** Also submit the place as `country`, `state` and `city`, for forms read with FormData. */
  submitted?: boolean
}

const PLACEHOLDER = {
  country: { field: "Select a country", filter: "Any country", type: "Type your country" },
  state: { field: "Select a state", filter: "Any state", type: "Type your state" },
  city: { field: "Select a city", filter: "Any city", type: "Type your city" },
} as const

/**
 * Loads one level of the picker. A null `key` means the level above is not chosen, so there is nothing to load.
 * A failed request counts as "empty", which turns the control into a text box.
 */
function useLevel(key: string | null, load: () => Promise<Option[]>): Level {
  const [level, setLevel] = React.useState<{ key: string | null; items: Option[] } | null>(null)
  const loadRef = React.useRef(load)
  loadRef.current = load

  React.useEffect(() => {
    if (key === null) return
    let active = true
    loadRef
      .current()
      .catch(() => [])
      .then((rows: Option[]) => {
        // Some states list the same city name twice; the name is what we store, so one entry is enough.
        const items = Array.from(new Map(rows.map((r) => [r.name, r])).values()).sort((a, b) =>
          a.name.localeCompare(b.name)
        )
        if (active) setLevel({ key, items })
      })
    return () => {
      active = false
    }
  }, [key])

  if (key === null) return { status: "idle", items: [] }
  // Rows of the previous country or state are never shown for the new one.
  if (level?.key !== key) return { status: "loading", items: [] }
  return { status: level.items.length ? "ready" : "empty", items: level.items }
}

/** Country, state and city selects that load each level when the level above is chosen. */
export function LocationSelect({
  idPrefix,
  variant = "field",
  value,
  defaultValue = NO_LOCATION,
  onValueChange,
  submitted,
}: LocationSelectProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const place = value ?? own
  const change = (next: LocationView) => {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }

  const countries = useLevel("all", async () =>
    (await getCountries()).map((c) => ({ code: c.iso2, name: c.name }))
  )
  const countryCode = countries.items.find((c) => c.name === place.country)?.code ?? null

  const states = useLevel(countryCode, async () =>
    (await getStatesOfCountry(countryCode!)).map((s) => ({ code: s.iso2, name: s.name }))
  )
  const stateCode = states.items.find((s) => s.name === place.state)?.code ?? null

  // Cities belong to the chosen state, or to the whole country when it has no states.
  const wholeCountry = states.status === "empty"
  const cities = useLevel(
    countryCode && (stateCode || wholeCountry) ? `${countryCode}/${stateCode ?? ""}` : null,
    async () =>
      (await getCitiesOfState(countryCode!, stateCode)).map((c) => ({ code: c.name, name: c.name }))
  )

  const isFilter = variant === "filter"

  const control = (
    level: keyof LocationView,
    label: string,
    { status, items }: Level,
    onChange: (name: string) => void
  ) => {
    const id = `${idPrefix}-${level}`
    const current = place[level]
    const text = PLACEHOLDER[level]
    // A saved name that is not in the loaded list (or not loaded yet) stays visible and selected.
    const options =
      current && !items.some((o) => o.name === current)
        ? [{ code: current, name: current }, ...items]
        : items
    const input =
      status === "empty" ? (
        <Input
          id={id}
          aria-label={isFilter ? label : undefined}
          value={current}
          onChange={(e) => onChange(e.target.value)}
          placeholder={text.type}
          maxLength={80}
        />
      ) : (
        <Select
          id={id}
          aria-label={isFilter ? label : undefined}
          value={current}
          onChange={(e) => onChange(e.target.value)}
          disabled={status === "loading" || (status === "idle" && !current)}
        >
          <option value="">{status === "loading" ? "Loading…" : text[variant]}</option>
          {options.map((o) => (
            <option key={o.code} value={o.name}>
              {o.name}
            </option>
          ))}
        </Select>
      )
    return isFilter ? (
      <React.Fragment key={id}>{input}</React.Fragment>
    ) : (
      <FormField key={id} id={id} label={label}>
        {input}
      </FormField>
    )
  }

  // The country list itself failed to load: the other two levels cannot load either, so let the user type them.
  const manual = countries.status === "empty"
  const controls = [
    control("country", "Country", countries, (country) =>
      change(manual ? { ...place, country } : { ...NO_LOCATION, country })
    ),
    // Countries without states skip this step.
    (!wholeCountry || manual || place.state) &&
      control("state", "State", manual ? countries : states, (state) =>
        change(manual ? { ...place, state } : { ...place, state, city: "" })
      ),
    control("city", "City", manual ? countries : cities, (city) => change({ ...place, city })),
  ]

  return (
    <>
      {isFilter ? <div className="locsel">{controls}</div> : controls}
      {submitted &&
        (["country", "state", "city"] as const).map((level) => (
          <input key={level} type="hidden" name={level} value={place[level]} />
        ))}
    </>
  )
}
