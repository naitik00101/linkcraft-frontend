"use client"

/**
 * Password reset completion form that reads the `?token=` query param and sets a new password.
 */

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import {
  newPasswordSchema,
  type NewPasswordData,
} from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { PasswordInput } from "@/components/ui/password-input"
import { AuthDone } from "@/components/forms/auth-done"

// Validates the reset token from the URL and lets the user choose a new password.
export function ResetPasswordForm() {
  const token = useSearchParams().get("token")
  const [done, setDone] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordData>({ resolver: zodResolver(newPasswordSchema) })

  if (done) {
    return (
      <AuthDone
        icon="check"
        title="Password updated"
        action={{ label: "Log in", href: "/login" }}
      >
        Your password was changed. Log in with the new one.
      </AuthDone>
    )
  }

  if (!token) {
    return (
      <p className="form-err" role="alert">
        This reset link is incomplete.{" "}
        <Link className="lnk" href="/reset">
          Request a new one
        </Link>
      </p>
    )
  }

  // Submits the URL token and new password to complete the reset flow.
  const onSubmit = handleSubmit(async ({ password }) => {
    setServerError(null)
    try {
      // console.debug("[reset-password-form] submitting new password", { hasToken: !!token })
      await authApi.resetPassword({ token, password })
      setDone(true)
    } catch (error) {
      // console.debug("[reset-password-form] reset failed", error)
      setServerError(errorMessage(error))
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}{" "}
          <Link className="lnk" href="/reset">
            Request a new link
          </Link>
        </p>
      )}
      <FormField
        id="p"
        label="New password"
        error={errors.password?.message}
        hint="At least 8 characters with upper and lower case letters, a number and a symbol."
      >
        <PasswordInput
          id="p"
          meter
          autoComplete="new-password"
          {...register("password")}
        />
      </FormField>
      <Button type="submit" size="lg" block disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Set new password"}
      </Button>
    </form>
  )
}
