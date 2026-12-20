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
  return (
    <div className={cn("fld", error && "bad", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span className="err" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
