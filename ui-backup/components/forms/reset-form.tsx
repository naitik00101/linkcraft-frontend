"use client"

/**
 * Forgot-password request form that sends a reset link and shows a generic confirmation screen.
 */

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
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
      // console.debug("[reset-form] requesting password reset", data.email)
      await authApi.forgotPassword(data)
      setEmail(data.email)
    } catch (error) {
      // console.debug("[reset-form] reset request failed", error)
      setServerError(errorMessage(error))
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
      <Button type="submit" size="lg" block disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  )
}
