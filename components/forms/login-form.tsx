"use client"

/**
 * Login form with Zod validation, unverified-email resend prompt, and safe post-login redirect.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { ApiError, errorMessage, isReportedGlobally } from "@/lib/api/client"
import { safeNextPath } from "@/lib/auth/session"
import { loginSchema, type LoginData } from "@/lib/validations/auth"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { useAuth } from "@/components/auth/auth-provider"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"

// Renders email/password sign-in and redirects either to `next` or the user's primary role dashboard.
export function LoginForm() {
  const router = useRouter()
  const next = safeNextPath(useSearchParams().get("next"))
  const { signIn } = useAuth()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [needsVerification, setNeedsVerification] = React.useState(false)
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>({ resolver: zodResolver(loginSchema) })

  // Authenticates the user; 403 indicates an unverified email so we reveal the resend action.
  const onSubmit = handleSubmit(async (data) => {
    setServerError(null)
    setNeedsVerification(false)
    try {
      // console.debug("[login-form] signing in", { email: data.email, remember: data.remember })
      const user = await signIn(data)
      // console.debug("[login-form] signed in, redirecting", next ?? `/dashboard/${user.roles[0]}`)
      router.replace(next ?? `/dashboard/${user.roles[0]}`)
    } catch (error) {
      // console.debug("[login-form] sign-in failed", error)
      setServerError(errorMessage(error))
      setNeedsVerification(error instanceof ApiError && error.status === 403)
    }
  })

  // Triggers a fresh verification OTP for the entered address and opens the OTP form.
  const resendVerification = async () => {
    const email = getValues("email").trim()
    try {
      // console.debug("[login-form] resending verification OTP", email)
      await authApi.resendVerification(email)
      const params = new URLSearchParams({ email })
      if (next) params.set("next", next)
      router.push(`/verify-email?${params.toString()}`)
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {serverError && (
        <p className="form-err" role="alert">
          {serverError}
          {needsVerification && (
            <button type="button" className="lnk" onClick={resendVerification}>
              Send verification code
            </button>
          )}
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
      <FormField id="p" label="Password" error={errors.password?.message}>
        <PasswordInput
          id="p"
          autoComplete="current-password"
          {...register("password")}
        />
      </FormField>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <label className="chk" style={{ margin: 0 }}>
          <input type="checkbox" {...register("remember")} />
          Keep me signed in
        </label>
        <Link className="lnk" href="/reset" style={{ fontSize: 14 }}>
          Forgot password?
        </Link>
      </div>
      <Button type="submit" size="lg" block disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>
      <p className="divider">or</p>
      <GoogleSignInButton next={next} />
    </form>
  )
}
