"use client"

/**
 * Multi-role sign-up form with URL-preselected role support and email verification confirmation state.
 */

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import type { SignupRole } from "@linkcraft/contracts"
import { useForm } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { errorMessage } from "@/lib/api/client"
import { withNext } from "@/lib/auth/session"
import { signupSchema, type SignupData } from "@/lib/validations/auth"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { AuthDone } from "@/components/forms/auth-done"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"

// Selectable account roles presented during onboarding; users can pick multiple roles at once.
const ROLES: { value: SignupRole; label: string }[] = [
  { value: "member", label: "Find work or events" },
  { value: "freelancer", label: "Freelance" },
  { value: "company", label: "Hire or build a team" },
  { value: "organizer", label: "Organize events" },
]

// Handles account registration and switches to a verification prompt once the API succeeds.
export function SignupForm() {
  const searchParams = useSearchParams()
  const preselected = searchParams.get("role")
  const [email, setEmail] = React.useState<string | null>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      roles: [
        ROLES.some((r) => r.value === preselected)
          ? (preselected as SignupRole)
          : "member",
      ],
      terms: false,
    },
  })

  if (email) {
    return (
      <AuthDone
        icon="mail"
        title="Check your email"
        action={{
          label: "Go to log in",
          href: withNext("/login", searchParams.get("next")),
        }}
      >
        We sent a verification link to <b>{email}</b>. Verify your email, then
        log in.
      </AuthDone>
    )
  }

  // Submits registration details (omitting the UI-only `terms` checkbox) and stores email to show confirmation.
  const onSubmit = handleSubmit(async ({ name, email, password, roles }) => {
    setServerError(null)
    try {
      // console.debug("[signup-form] submitting registration", { email, roles })
      await authApi.signUp({ name, email, password, roles })
      setEmail(email)
    } catch (error) {
      // console.debug("[signup-form] registration failed", error)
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
      <div className={"fld" + (errors.roles ? " bad" : "")}>
        <span className="lb">I want to</span>
        <div className="rolepick">
          {ROLES.map((r) => (
            <label key={r.value}>
              <input type="checkbox" value={r.value} {...register("roles")} />
              {r.label}
            </label>
          ))}
        </div>
        {errors.roles && (
          <span className="err" role="alert">
            {errors.roles.message}
          </span>
        )}
      </div>
      <FormField id="n" label="Full name" error={errors.name?.message}>
        <Input id="n" autoComplete="name" {...register("name")} />
      </FormField>
      <FormField id="e" label="Email" error={errors.email?.message}>
        <Input
          id="e"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>
      <FormField
        id="p"
        label="Password"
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
      <label className={"chk" + (errors.terms ? " bad" : "")}>
        <input type="checkbox" {...register("terms")} />
        <span>
          I agree to the{" "}
          <Link href="/legal#terms" className="lnk" style={{ fontSize: 14 }}>
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/legal#privacy" className="lnk" style={{ fontSize: 14 }}>
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {errors.terms && (
        <span
          className="err"
          role="alert"
          style={{ display: "block", marginBottom: 8 }}
        >
          {errors.terms.message}
        </span>
      )}
      <Button type="submit" size="lg" block disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
      <p className="divider">or</p>
      <GoogleSignInButton next={searchParams.get("next")} />
    </form>
  )
}
