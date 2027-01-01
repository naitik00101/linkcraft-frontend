"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { SIGNUP_ROLES, type SignupRole } from "@linkcraft/contracts"
import { useForm, type Path } from "react-hook-form"

import { authApi } from "@/lib/api/auth"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { safeNextPath } from "@/lib/auth/session"
import { useRedirectIfSignedIn } from "@/components/auth/auth-provider"
import { signupSchema, type SignupData } from "@/lib/validations/auth"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { Icons, type IconName } from "@/components/icons"
import { RadioCard, type Tone } from "@/components/kit"
import { Logo } from "@/components/site-header"

interface RoleOption {
  value: SignupRole
  title: string
  shortLabel: string
  description: string
  line: string
  icon: IconName
  tone: Tone
  points: string[]
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: "member",
    title: "Member",
    shortLabel: "Member",
    description: "Find jobs and paid event work",
    line: "Apply to jobs and projects, and get hired for paid work at events.",
    icon: "user",
    tone: "blue",
    points: [
      "Apply to jobs, projects and collaborations",
      "Apply for paid roles at events",
      "Track every application in one list",
    ],
  },
  {
    value: "freelancer",
    title: "Freelancer",
    shortLabel: "Freelancer",
    description: "Show your work and get hired",
    line: "Show your work, list your services and get hired for projects.",
    icon: "pen",
    tone: "purple",
    points: [
      "Public profile and portfolio",
      "Services with price and delivery time",
      "Get found by companies in the directory",
    ],
  },
  {
    value: "company",
    title: "Company / Founder",
    shortLabel: "Company",
    description: "Hire people and build a team",
    line: "Post jobs and projects, hire people and freelancers, and host events.",
    icon: "building",
    tone: "green",
    points: [
      "Company page with a Verified badge",
      "Post jobs, projects and collaborations",
      "Hire freelancers and host your own events",
    ],
  },
  {
    value: "organizer",
    title: "Organizer",
    shortLabel: "Organizer",
    description: "Run events and hire paid crew",
    line: "Run events and hire the paid crew you need for each one.",
    icon: "ticket",
    tone: "orange",
    points: [
      "Organizer page for your group",
      "Events with paid roles and pay",
      "Review applicants and hire crew",
    ],
  },
]

const isSignupRole = (v: string | null): v is SignupRole =>
  Boolean(v && SIGNUP_ROLES.includes(v as SignupRole))

export function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRole = searchParams.get("role")
  const initialRole: SignupRole = isSignupRole(rawRole) ? rawRole : "freelancer"
  const next = safeNextPath(searchParams.get("next"))
  useRedirectIfSignedIn(next)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [selected, setSelected] = React.useState<SignupRole>(initialRole)
  const [redirecting, setRedirecting] = React.useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      roles: [initialRole],
      terms: false,
    },
  })

  React.useEffect(() => {
    if (isSignupRole(rawRole)) {
      setSelected(rawRole)
      setValue("roles", [rawRole], { shouldValidate: true })
    }
  }, [rawRole, setValue])

  const active =
    ROLE_OPTIONS.find((item) => item.value === selected) ?? ROLE_OPTIONS[0]

  const chooseRole = (role: string) => {
    if (!isSignupRole(role)) return
    setSelected(role)
    setValue("roles", [role], { shouldValidate: true })
  }

  const onSubmit = handleSubmit(async ({ name, email, password, roles }) => {
    setServerError(null)
    try {
      await authApi.signUp({ name, email, password, roles })
      const params = new URLSearchParams({ email })
      if (next) params.set("next", next)
      setRedirecting(true)
      router.push(`/verify-email?${params.toString()}`)
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<SignupData>, { message }), setServerError)
    }
  })

  const busy = isSubmitting || redirecting

  return (
    <div className="lc-signup-shell">
      <header className="lc-setup-top">
        <Logo />
        <div className="lc-setup-top-right">
          <span>Already have an account?</span>
          <Link
            href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
            className={buttonVariants({ variant: "light", size: "sm" })}
          >
            Log in
          </Link>
        </div>
      </header>

      <main id="main" className="lc-signup-wrap">
        <section className="lc-signup-left">
          <div className="lc-signup-head">
            <span className="lc-eyebrow">Create your account</span>
            <h1>What do you want to do first?</h1>
            <p>
              Pick one role to start. You can add the others later in Settings,
              on the same account and with the same login.
            </p>
          </div>

          <div
            className="lc-role-cards"
            role="radiogroup"
            aria-label="Choose your starting role"
          >
            {ROLE_OPTIONS.map((option) => (
              <RadioCard
                key={option.value}
                name="signup-role"
                value={option.value}
                checked={selected === option.value}
                onChange={chooseRole}
                title={option.title}
                description={option.description}
                icon={option.icon}
                tone={option.tone}
                points={option.points}
              />
            ))}
          </div>

          {errors.roles && (
            <p className="form-err" role="alert">
              {errors.roles.message}
            </p>
          )}

          <div className="lc-role-later">
            <h3>Later, on the same account</h3>
            <div className="lc-role-later-item">
              <Icons.plus size={16} />
              <span>
                Add another role any time in <b>Settings → Roles</b>.
              </span>
            </div>
            <div className="lc-role-later-item">
              <Icons.layers size={16} />
              <span>
                Switch roles from the menu. No logout, no second account.
              </span>
            </div>
            <div className="lc-role-later-item">
              <Icons.search size={16} />
              <span>
                Jobs, events and profiles stay open to everyone, whatever your
                role.
              </span>
            </div>
          </div>
        </section>

        <section className="lc-signup-card">
          <span className="lc-eyebrow">Step 1 of 3 · Account</span>
          <h2>Sign up as {active.shortLabel}</h2>
          <p className="lc-signup-sub">{active.line}</p>
          {rawRole === selected && (
            <p className="dnote" role="status">
              {active.shortLabel} is pre-selected from the link you followed. You
              can still change it.
            </p>
          )}

          <form onSubmit={onSubmit} noValidate>
            {serverError && (
              <p className="form-err" role="alert">
                {serverError}
              </p>
            )}
            <GoogleSignInButton next={next} label="Sign up with Google" />
            <p className="divider">or</p>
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
              hint="8+ characters with upper and lower case, a number and a symbol."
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
                <Link href="/legal#terms" className="lnk lc-auth-link">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/legal#privacy" className="lnk lc-auth-link">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.terms && (
              <span className="err lc-auth-terms-err" role="alert">
                {errors.terms.message}
              </span>
            )}
            <Button type="submit" size="lg" block loading={busy}>
              {busy
                ? "Creating account…"
                : `Create account as ${active.shortLabel}`}
            </Button>
          </form>

          <div className="lc-signup-steps">
            <div className="lc-signup-step">
              <span>1</span> Create the account with one role
            </div>
            <div className="lc-signup-step">
              <span>2</span> Verify your email with a 6-digit code
            </div>
            <div className="lc-signup-step">
              <span>3</span> Three quick steps to set up {active.shortLabel}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
