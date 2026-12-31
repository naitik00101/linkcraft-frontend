"use client"

/**
 * Forgot-password request form that sends a reset link and shows a generic confirmation screen.
 */

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Path } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { resetSchema, type ResetData } from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { AuthDone } from "@/components/forms/auth-done"

// Renders the email input for requesting a password reset link, then swaps to a confirmation message.
export function ResetForm() {
  const [email, setEmail] = React.useState<string | null>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetData>({ resolver: zodResolver(resetSchema) })

  if (email) {
    return (
      <AuthDone
        icon="mail"
        title="Check your email"
        action={{ label: "Back to log in", href: "/login" }}
      >
        If an account exists for <b>{email}</b>, we sent a reset link. It
        expires in 1 hour.
      </AuthDone>
    )
  }

  // Requests a reset email; on success, stores the email to render the check-your-inbox state.
  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    try {
      await authApi.forgotPassword(data)
      setEmail(data.email)
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<ResetData>, { message }), setServerError)
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}
      <FormField id="e" label="Email" error={errors.email?.message}>
        <Input
          id="e"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>
      <Button type="submit" size="lg" block loading={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  )
}
