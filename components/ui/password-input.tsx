"use client"

import * as React from "react"

import { Input, type InputProps } from "@/components/ui/input"

/** Password field with a Show/Hide toggle. Optional strength meter. */
const PasswordInput = React.forwardRef<
  HTMLInputElement,
  InputProps & { meter?: boolean }
>(({ meter, onChange, ...props }, ref) => {
  const [visible, setVisible] = React.useState(false)
  const [score, setScore] = React.useState(0)

  return (
    <>
      <div className="pw">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          onChange={(e) => {
            onChange?.(e)
            if (meter) setScore(passwordScore(e.target.value))
          }}
          {...props}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {meter && (
        <div className="meter" data-s={score}>
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
    </>
  )
})
PasswordInput.displayName = "PasswordInput"

function passwordScore(v: string): number {
  if (!v) return 0
  let s = 0
  if (v.length >= 8) s++
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++
  if (/\d/.test(v)) s++
  if (/[^A-Za-z0-9]/.test(v) || v.length >= 14) s++
  return s
}

export { PasswordInput }
