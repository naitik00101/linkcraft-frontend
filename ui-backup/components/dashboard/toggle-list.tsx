"use client"

/**
 * Settings toggles; state is local only (preview), nothing is sent to the API.
 */

import * as React from "react"

import type { ToggleDef } from "@/types/dashboard"
import { cn } from "@/lib/utils"

// Accessible custom switch backed by local React state for preview settings toggles.
function Switch({ defaultOn }: { defaultOn: boolean }) {
  const [on, setOn] = React.useState(defaultOn)
  return (
    <div
      className={cn("sw", on && "on")}
      role="switch"
      tabIndex={0}
      aria-checked={on}
      onClick={() => {
        // console.debug("[toggle-list] toggled switch", !on)
        setOn((v) => !v)
      }}
      onKeyDown={(e) => {
        // A div switch is not natively keyboard-operable, so mirror button behaviour for Space/Enter.
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault()
          setOn((v) => !v)
        }
      }}
    />
  )
}

// Renders a vertical list of labeled settings rows with local toggle switches.
export function ToggleList({ items }: { items: ToggleDef[] }) {
  return (
    <>
      {items.map((t) => (
        <div className="tg" key={t.label}>
          <div>
            <b style={{ fontWeight: 500 }}>{t.label}</b>
            {t.description && <small>{t.description}</small>}
          </div>
          <Switch defaultOn={!!t.on} />
        </div>
      ))}
    </>
  )
}
