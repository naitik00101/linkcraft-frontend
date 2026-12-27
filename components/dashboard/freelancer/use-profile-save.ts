"use client"

import * as React from "react"
import { UpdateProfileSchema, type UpdateProfileDto } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { ApiError, errorMessage, isReportedGlobally } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"

export type FieldErrors = Record<string, string>

export function useProfileSave(onSaved: () => void) {
  const [busy, setBusy] = React.useState(false)
  const [errors, setErrors] = React.useState<FieldErrors>({})

  const save = async (dto: unknown, message: string): Promise<UpdateProfileDto | null> => {
    const parsed = UpdateProfileSchema.safeParse(dto)
    if (!parsed.success) {
      const next: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        next[issue.path.join(".")] ??=
          issue.code === "too_big" && issue.origin === "array"
            ? `Up to ${issue.maximum} allowed.`
            : issue.message
      }
      setErrors(next)
      return null
    }
    setBusy(true)
    setErrors({})
    try {
      await api.profiles.update(parsed.data)
      toast(message)
      onSaved()
      return parsed.data
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
      if (error instanceof ApiError) {
        setErrors(Object.fromEntries(error.fieldErrors.map((f) => [f.path, f.message])))
      }
      return null
    } finally {
      setBusy(false)
    }
  }

  return { busy, errors, save }
}
