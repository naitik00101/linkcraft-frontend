"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Icons } from "@/components/icons"

export interface TagInputProps {
  id: string
  value: string[]
  onChange: (tags: string[]) => void
  max?: number
  maxLength?: number
  placeholder?: string
  invalid?: boolean
  describedBy?: string
}

export function TagInput({
  id,
  value,
  onChange,
  max = 30,
  maxLength = 40,
  placeholder = "Type and press Enter",
  invalid,
  describedBy,
}: TagInputProps) {
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const add = (raw: string) => {
    const known = new Set(value.map((tag) => tag.toLowerCase()))
    const next = [...value]
    for (const part of raw.split(",")) {
      const tag = part.trim().slice(0, maxLength)
      if (!tag || known.has(tag.toLowerCase()) || next.length >= max) continue
      known.add(tag.toLowerCase())
      next.push(tag)
    }
    if (next.length !== value.length) onChange(next)
    setDraft("")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      add(draft)
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div className={cn("in jrp-box tag-box", invalid && "bad")} onClick={() => inputRef.current?.focus()}>
      {value.map((tag) => (
        <span key={tag} className="chip on jrp-chip">
          {tag}
          <button
            type="button"
            className="jrp-x"
            aria-label={`Remove ${tag}`}
            onClick={(event) => {
              event.stopPropagation()
              onChange(value.filter((t) => t !== tag))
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
        value={draft}
        maxLength={maxLength * 4}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        placeholder={value.length >= max ? "" : placeholder}
        disabled={value.length >= max}
        onChange={(event) => {
          const text = event.target.value
          if (text.includes(",")) add(text)
          else setDraft(text)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => draft.trim() && add(draft)}
      />
    </div>
  )
}
