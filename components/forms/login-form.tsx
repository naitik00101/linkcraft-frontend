"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { landingRole } from "@linkcraft/contracts"
import { useForm, type Path } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { ApiError, errorMessage, isReportedGlobally } from "@/lib/api/client"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { safeNextPath } from "@/lib/auth/session"
import { loginSchema, type LoginData } from "@/lib/validations/auth"
import { toast } from "@/hooks/use-toast"
import { Button, useLockedClick } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { useAuth, useRedirectIfSignedIn } from "@/components/auth/auth-provider"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safeNextPath(searchParams.get("next"))
  const { signIn, status } = useAuth()
  useRedirectIfSignedIn(next)
  const [serverError, setServerError] = React.useState<string | null>(
    searchParams.get("error") === "google"
      ? "Google sign-in was cancelled or could not be completed. Please try again."
      : null
  )
  const [needsVerification, setNeedsVerification] = React.useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    setNeedsVerification(false)
    try {
      const user = await signIn(data)
      router.replace(next ?? `/dashboard/${landingRole(user)}`)
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<LoginData>, { message }))
      if (!isReportedGlobally(error) || (error instanceof ApiError && error.status === 429)) {
        setServerError(errorMessage(error))
      }
      setNeedsVerification(error instanceof ApiError && error.status === 403)
    }
  })

  const resendVerification = async () => {
    const email = getValues("email").trim()
    try {
      await authApi.resendVerification(email)
      const params = new URLSearchParams({ email })
      if (next) params.set("next", next)
      router.push(`/verify-email?${params.toString()}`)
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    }
  }
  const resend = useLockedClick(resendVerification)
  const busy = isSubmitting || status === "authenticated"

  return (
    <form onSubmit={onSubmit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
          {needsVerification && (
            <button
              type="button"
              className="lnk"
              onClick={resend.onClick}
              disabled={resend.busy}
              aria-busy={resend.busy || undefined}
            >
              Send verification code
            </button>
          )}
        </p>
      )}
      <GoogleSignInButton next={next} />
      <p className="divider">or</p>
      <FormField id="e" label="Email" error={errors.email?.message}>
        <Input
          id="e"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>
      <FormField id="p" label="Password" error={errors.password?.message}>
        <PasswordInput
          id="p"
          autoComplete="current-password"
          {...register("password")}
        />
      </FormField>
      <div className="lc-auth-row">
        <label className="chk lc-auth-chk">
          <input type="checkbox" {...register("remember")} />
          Keep me signed in on this device
        </label>
        <Link className="lnk lc-auth-link" href="/reset">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" size="lg" block loading={busy}>
        {busy ? "Logging in…" : "Log in"}
      </Button>
    </form>
  )
}
