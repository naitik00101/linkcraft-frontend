"use client"

/**
 * 6-digit email OTP verification form.
 *
 * Flow:
 * 1. Pre-fill `email` from `?email=` (set by signup or unverified login redirect).
 * 2. Submit `{ email, otp }` to `POST /api/auth/verify-email` (which sets session cookies).
 * 3. Refresh `AuthProvider` and navigate to `?next=` or `/onboarding`.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type Path } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { safeNextPath } from "@/lib/auth/session"
import { verifyEmailSchema, type VerifyEmailData } from "@/lib/validations/auth"
import { useAuth } from "@/components/auth/auth-provider"
import { Button, useLockedClick } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"

const RESEND_COOLDOWN_SEC = 30

export function VerifyEmail() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const searchParams = useSearchParams()
  const initialEmail = searchParams.get("email") ?? ""
  const next = safeNextPath(searchParams.get("next"))

  const [serverError, setServerError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(
    initialEmail
      ? `We sent a 6-digit code to ${initialEmail}. It expires in 10 minutes.`
      : null
  )
  const [cooldown, setCooldown] = React.useState(0)
  const [redirecting, setRedirecting] = React.useState(false)

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailData>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { email: initialEmail, otp: "" },
  })

  // Sync `?email=` if search params resolve after mount.
  React.useEffect(() => {
    if (initialEmail && !getValues("email")) setValue("email", initialEmail)
  }, [getValues, initialEmail, setValue])

  // Countdown timer so the user doesn't spam resend and hit the backend rate limit.
  React.useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    try {
      await authApi.verifyEmail(data)
      await Promise.resolve(refreshUser()).catch(() => undefined)
      setRedirecting(true)
      router.replace(next ?? "/onboarding")
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<VerifyEmailData>, { message }), setServerError)
    }
  })

  const handleResend = async () => {
    const email = getValues("email").trim()
    if (!email) {
      setServerError("Enter your email address first.")
      return
    }
    setServerError(null)
    try {
      const { message } = await authApi.resendVerification(email)
      setNotice(message)
      setCooldown(RESEND_COOLDOWN_SEC)
    } catch (error) {
      if (!isReportedGlobally(error)) setServerError(errorMessage(error))
    }
  }
  const resend = useLockedClick(handleResend)
  const busy = isSubmitting || redirecting

  return (
    <form onSubmit={onSubmit} noValidate>
      {notice && !serverError && <p className="dnote">{notice}</p>}
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
        </p>
      )}

      <FormField id="ve-email" label="Email" error={errors.email?.message}>
        <Input
          id="ve-email"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>

      <FormField
        id="ve-otp"
        label="6-digit verification code"
        error={errors.otp?.message}
        hint="Check your inbox (and Spam folder) for the 6-digit code."
      >
        <Input
          id="ve-otp"
          className="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          {...register("otp")}
        />
      </FormField>

      <Button type="submit" size="lg" block loading={busy}>
        {busy ? "Verifying…" : "Verify & continue"}
      </Button>

      <p className="alt">
        Didn&apos;t get the code?{" "}
        <button
          type="button"
          className="lnk"
          onClick={resend.onClick}
          disabled={resend.busy || cooldown > 0}
          aria-busy={resend.busy || undefined}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : resend.busy ? "Sending…" : "Resend code"}
        </button>{" "}
        · <Link href="/login">Back to log in</Link>
      </p>
    </form>
  )
}
