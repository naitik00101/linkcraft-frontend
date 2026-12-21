"use client"

/**
 * Cascading Country → State → City picker, used by every form and filter that asks for a city.
 *
 * Data: @countrystatecity/countries-browser fetches small JSON files from jsDelivr only when needed
 * (the country list once, then one file per chosen country and one per chosen state) and keeps them
 * in memory, so no location data ships in the JS bundle. next.config.mjs allows cdn.jsdelivr.net in
 * connect-src for this. Data licence: ODbL, credited on /legal.
 *
 * The value is only the city name: the backend stores one `city` text field and filters on it, so
 * country and state are steps to find the city. A saved city stays selected until another is chosen.
 *
 * Fallbacks: a country without states lists its cities directly; when no city list is available
 * (no data, or the CDN could not be reached) the city becomes a text box, so the user is never stuck.
 *
 * Flow: country → getStatesOfCountry → state → getCitiesOfState → city → onValueChange / hidden input
 */

import * as React from "react"
import {
  getCitiesOfState,
  getCountries,
  getStatesOfCountry,
} from "@countrystatecity/countries-browser"

import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

/** Preselected country: LinkCraft's listings and events are in India. */
const DEFAULT_COUNTRY = { code: "IN", name: "India" }

interface Option {
  code: string
  name: string
}

/** idle = nothing to load yet, empty = loaded but no rows (or the request failed). */
type Status = "idle" | "loading" | "ready" | "empty"

interface LocationSelectProps {
  /** Prefix for the control ids, e.g. "ob" gives ob-country, ob-state and ob-city. */
  idPrefix: string
  /** "field": three labelled form fields. "filter": compact stacked selects for a filter sidebar. */
  variant?: "field" | "filter"
  /** Label of the city control. */
  cityLabel?: string
  /** Controlled city. Leave undefined and use defaultValue for uncontrolled forms. */
  value?: string
  /** Starting city when uncontrolled, e.g. the saved city on an edit form. */
  defaultValue?: string
  onValueChange?: (city: string) => void
  /** When set, the city is also submitted under this name, for forms read with FormData. */
  name?: string
  required?: boolean
}

const byName = (a: Option, b: Option) => a.name.localeCompare(b.name)

/** Country, state and city selects that load each level when the level above is chosen. */
export function LocationSelect({
  idPrefix,
  variant = "field",
  cityLabel = "City",
  value,
  defaultValue = "",
  onValueChange,
  name,
  required,
}: LocationSelectProps) {
  const [ownCity, setOwnCity] = React.useState(defaultValue)
  const city = value ?? ownCity
  const [country, setCountry] = React.useState(DEFAULT_COUNTRY.code)
  const [state, setState] = React.useState("")
  const [countries, setCountries] = React.useState<Option[]>([])
  const [states, setStates] = React.useState<{ status: Status; items: Option[] }>({
    status: "loading",
    items: [],
  })
  const [cities, setCities] = React.useState<{ status: Status; items: string[] }>({
    status: "idle",
    items: [],
  })

  // Last city this component reported, to tell its own changes from the parent's (e.g. "Clear all").
  const reported = React.useRef(city)
  const setCity = (next: string) => {
    reported.current = next
    if (value === undefined) setOwnCity(next)
    onValueChange?.(next)
  }

  React.useEffect(() => {
    if (city === reported.current) return
    reported.current = city
    if (!city) setState("")
  }, [city])

  React.useEffect(() => {
    let active = true
    getCountries()
      .then((rows) => {
        if (active) setCountries(rows.map((c) => ({ code: c.iso2, name: c.name })).sort(byName))
      })
      .catch(() => {
        if (active) setCountries([])
      })
    return () => {
      active = false
    }
  }, [])

  React.useEffect(() => {
    let active = true
    setStates({ status: "loading", items: [] })
    getStatesOfCountry(country).then((rows) => {
      if (!active) return
      const items = rows.map((s) => ({ code: s.iso2, name: s.name })).sort(byName)
      setStates({ status: items.length ? "ready" : "empty", items })
    })
    return () => {
      active = false
    }
  }, [country])

  // Which city file to load: the chosen state, the whole country when it has no states (null),
  // or nothing yet ("") while states load or no state is chosen.
  const scope = state || (states.status === "empty" ? null : "")

  React.useEffect(() => {
    if (scope === "") {
      setCities({ status: "idle", items: [] })
      return
    }
    let active = true
    setCities({ status: "loading", items: [] })
    getCitiesOfState(country, scope).then((rows) => {
      if (!active) return
      const items = Array.from(new Set(rows.map((c) => c.name))).sort((a, b) => a.localeCompare(b))
      setCities({ status: items.length ? "ready" : "empty", items })
    })
    return () => {
      active = false
    }
  }, [country, scope])

  const chooseCountry = (code: string) => {
    setCountry(code)
    setState("")
    setCity("")
  }
  const chooseState = (code: string) => {
    setState(code)
    setCity("")
  }

  const isFilter = variant === "filter"
  const countryOptions = countries.length ? countries : [DEFAULT_COUNTRY]
  // A saved city that is not in the loaded list (no state chosen yet) stays visible and selected.
  const cityOptions = city && !cities.items.includes(city) ? [city, ...cities.items] : cities.items
  const cityPlaceholder =
    cities.status === "loading"
      ? "Loading cities…"
      : cities.status === "idle"
        ? isFilter
          ? "Any city"
          : "Select a state first"
        : isFilter
          ? "Any city"
          : "Select a city"

  const ids = {
    country: `${idPrefix}-country`,
    state: `${idPrefix}-state`,
    city: `${idPrefix}-city`,
  }

  const wrap = (id: string, label: string, control: React.ReactNode) =>
    isFilter ? (
      <React.Fragment key={id}>{control}</React.Fragment>
    ) : (
      <FormField key={id} id={id} label={label}>
        {control}
      </FormField>
    )

  const controls = [
    wrap(
      ids.country,
      "Country",
      <Select
        id={ids.country}
        aria-label={isFilter ? "Country" : undefined}
        value={country}
        onChange={(e) => chooseCountry(e.target.value)}
        required={required}
      >
        {countryOptions.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </Select>
    ),
    states.status !== "empty" &&
      wrap(
        ids.state,
        "State",
        <Select
          id={ids.state}
          aria-label={isFilter ? "State" : undefined}
          value={state}
          onChange={(e) => chooseState(e.target.value)}
          disabled={states.status === "loading"}
          required={required}
        >
          <option value="">
            {states.status === "loading"
              ? "Loading states…"
              : isFilter
                ? "Any state"
                : "Select a state"}
          </option>
          {states.items.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </Select>
      ),
    wrap(
      ids.city,
      cityLabel,
      cities.status === "empty" ? (
        <Input
          id={ids.city}
          aria-label={isFilter ? cityLabel : undefined}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Type your city"
          maxLength={80}
          required={required}
        />
      ) : (
        <Select
          id={ids.city}
          aria-label={isFilter ? cityLabel : undefined}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={cities.status === "loading" || (cities.status === "idle" && !city)}
          required={required}
        >
          <option value="">{cityPlaceholder}</option>
          {cityOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      )
    ),
  ]

  return (
    <>
      {isFilter ? <div className="locsel">{controls}</div> : controls}
      {name && <input type="hidden" name={name} value={city} />}
    </>
  )
}
