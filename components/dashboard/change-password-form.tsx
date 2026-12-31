"use client"

/**
 * Change-password form: validates with the shared contracts schema, so rules match the backend exactly.
 */

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ChangePasswordSchema,
  type ChangePasswordDto,
} from "@linkcraft/contracts"
import { useForm, type Path } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { toast } from "@/hooks/use-toast"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { PasswordInput } from "@/components/ui/password-input"
import { useAuth } from "@/components/auth/auth-provider"

export function ChangePasswordForm() {
  const { user } = useAuth()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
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
      applyApiErrors(error, (path, message) => setError(path as Path<ChangePasswordDto>, { message }))
      setServerError(errorMessage(error))
    }
  })

  return (
    <div className="dp">
      <div className="dph">
        <h3>Change password</h3>
      </div>
      <div className="dpb">
        {user?.hasPassword === false ? (
          <>
            <p className="dnote">
              Your account signs in with Google and does not have a password yet.
            </p>
            <Link className={buttonVariants({ size: "lg" })} href="/reset">
              Set a password
            </Link>
          </>
        ) : (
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
            <Button type="submit" size="lg" loading={isSubmitting}>
              {isSubmitting ? "Saving…" : "Change password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
