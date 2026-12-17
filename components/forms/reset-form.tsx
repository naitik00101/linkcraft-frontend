"use client"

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

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    try {
      await authApi.forgotPassword(data)
      setEmail(data.email)
    } catch (error) {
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
