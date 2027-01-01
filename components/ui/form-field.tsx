import * as React from "react"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

interface FormFieldProps {
  id: string
  label: string
  error?: string
  hint?: string
  className?: string
  children: React.ReactNode
}

/** Label + control + inline validation message. Pair with react-hook-form's `register`. */
export function FormField({
  id,
  label,
  error,
  hint,
  className,
  children,
}: FormFieldProps) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  const control =
    React.isValidElement<Record<string, unknown>>(children) &&
    children.type !== React.Fragment &&
    describedBy
      ? React.cloneElement(children, {
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
        })
      : children
  return (
    <div className={cn("fld", error && "bad", className)}>
      <Label htmlFor={id}>{label}</Label>
      {control}
      {hint && !error && (
        <span id={`${id}-hint`} className="hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${id}-err`} className="err" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
