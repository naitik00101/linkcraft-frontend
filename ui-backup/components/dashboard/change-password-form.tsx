"use client"

/**
 * Change-password form: validates with the shared contracts schema, so rules match the backend exactly.
 */

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ChangePasswordSchema,
  type ChangePasswordDto,
} from "@linkcraft/contracts"
import { useForm } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { PasswordInput } from "@/components/ui/password-input"

export function ChangePasswordForm() {
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordDto>({
    resolver: zodResolver(ChangePasswordSchema),
  })

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    try {
      // console.debug("[change-password] submitting")
      const { message } = await authApi.changePassword(data)
      // Clear fields so the old/new passwords don't linger in the DOM after success.
      reset()
      toast(message)
    } catch (error) {
      setServerError(errorMessage(error))
    }
  })

  return (
    <div className="dp">
      <div className="dph">
        <h3>Change password</h3>
      </div>
      <div className="dpb">
        <form onSubmit={onSubmit} noValidate>
          {serverError && (
            <p className="form-err" role="alert">
              {serverError}
            </p>
          )}
          <FormField
            id="cp_current"
            label="Current password"
            error={errors.currentPassword?.message}
          >
            <PasswordInput
              id="cp_current"
              autoComplete="current-password"
              {...register("currentPassword")}
            />
          </FormField>
          <FormField
            id="cp_new"
            label="New password"
            error={errors.newPassword?.message}
            hint="At least 8 characters with upper and lower case letters, a number and a symbol."
          >
            <PasswordInput
              id="cp_new"
              autoComplete="new-password"
              {...register("newPassword")}
            />
          </FormField>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Change password"}
          </Button>
        </form>
      </div>
    </div>
  )
}
