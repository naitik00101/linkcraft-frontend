"use client"

import * as React from "react"
import { JOB_ROLE_CATEGORIES, JOB_ROLE_CATEGORY } from "@linkcraft/contracts"

import { cn } from "@/lib/utils"
import { Icons } from "@/components/icons"

export interface JobRolePickerProps {
  id: string
  value: string[]
  onChange: (roles: string[]) => void
  max?: number
  invalid?: boolean
  describedBy?: string
}

interface RoleOption {
  role: string
  family: string
}

const lower = (text: string) => text.toLowerCase()

export function JobRolePicker({ id, value, onChange, max = 10, invalid, describedBy }: JobRolePickerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [family, setFamily] = React.useState<string>(
    () => (value[0] && JOB_ROLE_CATEGORY.get(value[0])) || JOB_ROLE_CATEGORIES[0].name
  )
  const [active, setActive] = React.useState(0)

  const selected = React.useMemo(() => new Set(value), [value])
  const full = value.length >= max
  const q = lower(query.trim())
  const listId = `${id}-list`

  const options = React.useMemo<RoleOption[]>(() => {
    if (q) {
      return JOB_ROLE_CATEGORIES.flatMap((c) =>
        c.roles.filter((role) => lower(role).includes(q)).map((role) => ({ role, family: c.name }))
      )
    }
    const current = JOB_ROLE_CATEGORIES.find((c) => c.name === family) ?? JOB_ROLE_CATEGORIES[0]
    return current.roles.map((role) => ({ role, family: current.name }))
  }, [q, family])

  const pickedPerFamily = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const role of value) {
      const name = JOB_ROLE_CATEGORY.get(role)
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    return counts
  }, [value])

  React.useEffect(() => setActive(0), [q, family])

  React.useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" })
  }, [open, active, id])

  const toggle = (role: string) => {
    if (selected.has(role)) onChange(value.filter((r) => r !== role))
    else if (!full) onChange([...value, role])
    setQuery("")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, options.length - 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const option = options[active]
      if (!open) setOpen(true)
      else if (option && (selected.has(option.role) || !full)) toggle(option.role)
    } else if (event.key === "Escape") {
      setOpen(false)
    } else if (event.key === "Backspace" && !query && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  const onBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }

  return (
    <div className="jrp" onBlur={onBlur}>
      <div
        className={cn("in jrp-box", invalid && "bad")}
        onClick={() => {
          inputRef.current?.focus()
          setOpen(true)
        }}
      >
        {value.map((role) => (
          <span key={role} className="chip on jrp-chip">
            {role}
            <button
              type="button"
              className="jrp-x"
              aria-label={`Remove ${role}`}
              onClick={(event) => {
                event.stopPropagation()
                onChange(value.filter((r) => r !== role))
              }}
            >
              <Icons.x size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          className="jrp-input"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-activedescendant={open && options[active] ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          value={query}
          placeholder={value.length ? (full ? "" : "Add another role") : "Search or pick a job role"}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {value.length > 0 && (
          <button
            type="button"
            className="jrp-clear"
            aria-label="Remove all roles"
            title="Remove all roles"
            onClick={(event) => {
              event.stopPropagation()
              onChange([])
              setQuery("")
            }}
          >
            <Icons.x size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div className={cn("jrp-pop", q && "search")} onMouseDown={(event) => event.preventDefault()}>
          {!q && (
            <ul className="jrp-cats" aria-label="Job categories">
              {JOB_ROLE_CATEGORIES.map((c) => {
                const count = pickedPerFamily.get(c.name) ?? 0
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      className={cn("jrp-cat", c.name === family && "on")}
                      aria-pressed={c.name === family}
                      onClick={() => setFamily(c.name)}
                    >
                      <span>{c.name}</span>
                      {count > 0 && <span className="jrp-count">{count}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="jrp-col">
            <ul
              id={listId}
              className="jrp-list"
              role="listbox"
              aria-multiselectable="true"
              aria-label={q ? "Matching roles" : `${family} roles`}
            >
              {options.map((o, i) => {
                const on = selected.has(o.role)
                const disabled = !on && full
                return (
                  <li
                    key={o.role}
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled={disabled || undefined}
                    className={cn("jrp-opt", i === active && "act", on && "on")}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => !disabled && toggle(o.role)}
                  >
                    <span className="jrp-opt-main">
                      <span>{o.role}</span>
                      {q && <span className="jrp-fam">{o.family}</span>}
                    </span>
                    {on && <Icons.check size={15} aria-hidden="true" />}
                  </li>
                )
              })}
            </ul>
            {options.length === 0 && (
              <p className="jrp-none">No role matches &ldquo;{query.trim()}&rdquo;. Try a shorter word.</p>
            )}
          </div>
          <p className="jrp-foot" aria-live="polite">
            {value.length} of {max} picked{full ? " · remove one to pick another" : ""}
          </p>
        </div>
      )}
    </div>
  )
}
