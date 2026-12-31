"use client"

import * as React from "react"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"
import type { ZodError } from "zod"
import {
  SIGNUP_ROLES,
  UpdateProfileSchema,
  UpsertOrgSchema,
  visibleRoles,
  type AuthUser,
  type SignupRole,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { cn } from "@/lib/utils"
import { useAuth } from "@/components/auth/auth-provider"
import { Icons } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { RadioCard, RoleIcon, Steps, Switch, roleIcon, roleLabel, roleTone } from "@/components/kit"
import { ADD_DESC, reportError, rolesChanged } from "@/components/dashboard/settings/roles-tab"

const PICK_TITLE: Record<SignupRole, string> = {
  member: "Member",
  freelancer: "Freelancer",
  company: "Company / Founder",
  organizer: "Organizer",
}

const PICK_NOTE: Record<SignupRole, string> = {
  member: "Track every application in one place",
  freelancer: "Companies can find you in Find talent",
  company: "Can also host events through an organization",
  organizer: "For people who only organize events",
}

const KEEPS: Record<SignupRole, string> = {
  member: "Your applications, event work and messages",
  freelancer: "Your profile, proposals and messages",
  company: "Your listings, applicants and messages",
  organizer: "Your events, paid roles and crew",
}

const STEPS = ["Choose", "Set up", "Done"]

const fieldErrors = (error: ZodError) =>
  Object.fromEntries(error.issues.map((i) => [String(i.path[0]), i.message]))

export interface AddRoleTabProps {
  user: AuthUser
}

export function AddRoleTab({ user }: AddRoleTabProps) {
  const router = useRouter()
  const pathname = usePathname()
  const asked = useSearchParams().get("role")
  const routeRole = useParams<{ role: string }>().role
  const { refreshUser } = useAuth()
  const [owned] = React.useState(() => user.roles)
  const choices = SIGNUP_ROLES.filter((r) => !owned.includes(r))
  const [pick, setPick] = React.useState<SignupRole | undefined>(
    () => choices.find((r) => r === asked) ?? choices[0]
  )
  const [step, setStep] = React.useState(0)
  const [saving, setSaving] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [headline, setHeadline] = React.useState("")
  const [skills, setSkills] = React.useState<string[]>([])
  const [skill, setSkill] = React.useState("")
  const [isPublic, setIsPublic] = React.useState(true)
  const [name, setName] = React.useState("")
  const [website, setWebsite] = React.useState("")
  const [city, setCity] = React.useState("")

  const here = SIGNUP_ROLES.find((r) => r === routeRole) ?? "member"
  const toRoles = () => router.replace(`${pathname}?tab=roles`)
  const ownedText = new Intl.ListFormat("en").format(
    owned.filter((r) => r !== "admin").map(roleLabel)
  )

  if (!pick) {
    return (
      <section className="st-card" aria-labelledby="st-adh">
        <div className="st-ch">
          <div className="st-hd">
            <h2 className="st-cht" id="st-adh">Add a role</h2>
            <span className="st-sub">You already have every role LinkCraft offers.</span>
          </div>
        </div>
        <div className="st-body">
          <div className="st-actions">
            <Button variant="light" onClick={toRoles}>Back to Roles</Button>
          </div>
        </div>
      </section>
    )
  }

  const label = roleLabel(pick)

  const addSkill = () => {
    const next = skill.trim()
    if (next && !skills.some((s) => s.toLowerCase() === next.toLowerCase())) {
      setSkills([...skills, next])
    }
    setSkill("")
  }

  const save = async (finish: () => Promise<unknown>) => {
    setErrors({})
    setSaving(true)
    try {
      await api.profiles.addRole(pick)
      await finish()
      await refreshUser()
      rolesChanged()
      setStep(2)
    } catch (error) {
      reportError(error)
    } finally {
      setSaving(false)
    }
  }

  const submit = () => {
    if (pick === "freelancer") {
      const parsed = UpdateProfileSchema.safeParse({ headline, skills, isPublic })
      if (!parsed.success) return setErrors(fieldErrors(parsed.error))
      return void save(() => api.profiles.update(parsed.data))
    }
    if (pick === "company" || pick === "organizer") {
      const parsed = UpsertOrgSchema.safeParse(
        pick === "company"
          ? { kind: pick, name, website: website.trim() }
          : { kind: pick, name, city }
      )
      if (!parsed.success) return setErrors(fieldErrors(parsed.error))
      return void save(() => api.orgs.create(parsed.data))
    }
    void save(async () => undefined)
  }

  const openHome = async () => {
    setSaving(true)
    try {
      await api.profiles.setActiveRole(pick)
      await refreshUser()
      router.push(`/onboarding?role=${pick}`)
    } catch (error) {
      reportError(error)
      setSaving(false)
    }
  }

  const menu = visibleRoles(user).filter((r) => r !== pick && r !== "admin")

  return (
    <>
      <section className="st-card" aria-labelledby="st-adh">
        <div className="st-ch">
          <div className="st-hd">
            <h2 className="st-cht" id="st-adh">Add a role</h2>
            <span className="st-sub">You are a {ownedText}. Add another role to the same account.</span>
          </div>
          <Steps steps={STEPS} current={step} />
        </div>

        {step === 0 && (
          <div className="st-body">
            <div className="st-grid" role="radiogroup" aria-label="Role to add">
              {choices.map((r) => (
                <RadioCard
                  key={r}
                  name="st-new-role"
                  value={r}
                  checked={pick === r}
                  onChange={() => setPick(r)}
                  title={PICK_TITLE[r]}
                  description={`${ADD_DESC[r]}.`}
                  note={PICK_NOTE[r]}
                  icon={roleIcon(r)}
                  tone={roleTone(r)}
                />
              ))}
            </div>
            <div className="st-actions">
              <span className="st-sub">Admin is never offered here. The LinkCraft team gives it.</span>
              <Button onClick={() => setStep(1)}>
                Continue with {label}
                <Icons.arrow size={16} />
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <form
            className="st-body"
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            <p className="st-lead">Just the basics now. You can finish the rest later from the {label} home.</p>
            {pick === "freelancer" && (
              <>
                <FormField id="st-headline" label="Headline" error={errors.headline}>
                  <Input
                    id="st-headline"
                    value={headline}
                    maxLength={120}
                    onChange={(e) => setHeadline(e.target.value)}
                  />
                </FormField>
                <FormField id="st-skill" label="Skills" error={errors.skills}>
                  <div className="st-skills">
                    {skills.map((s) => (
                      <span className="st-skill" key={s}>
                        {s}
                        <button
                          type="button"
                          className="st-x"
                          aria-label={`Remove ${s}`}
                          onClick={() => setSkills(skills.filter((x) => x !== s))}
                        >
                          <Icons.x size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="st-add">
                    <Input
                      id="st-skill"
                      value={skill}
                      maxLength={40}
                      placeholder="Add a skill"
                      onChange={(e) => setSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          addSkill()
                        }
                      }}
                    />
                    <Button variant="light" onClick={addSkill} disabled={!skill.trim()}>
                      <Icons.plus size={15} />
                      Add
                    </Button>
                  </div>
                </FormField>
                <div className="st-note">
                  <span className="st-hd st-grow">
                    <b className="st-name">List me in the Freelancers directory</b>
                    <span className="st-sub">Companies can find you in Find talent. You can turn it off any time.</span>
                  </span>
                  <Switch
                    checked={isPublic}
                    onChange={setIsPublic}
                    label="List me in the Freelancers directory"
                  />
                </div>
              </>
            )}
            {pick === "company" && (
              <>
                <FormField id="st-cname" label="Company name" error={errors.name}>
                  <Input
                    id="st-cname"
                    value={name}
                    autoComplete="organization"
                    onChange={(e) => setName(e.target.value)}
                  />
                </FormField>
                <FormField id="st-site" label="Website" error={errors.website}>
                  <Input
                    id="st-site"
                    type="url"
                    value={website}
                    placeholder="https://"
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </FormField>
                <p className="hint">You can ask for the Verified badge later, from the company page.</p>
              </>
            )}
            {pick === "organizer" && (
              <>
                <FormField id="st-oname" label="Organizer name" error={errors.name}>
                  <Input
                    id="st-oname"
                    value={name}
                    autoComplete="organization"
                    onChange={(e) => setName(e.target.value)}
                  />
                </FormField>
                <FormField id="st-city" label="City" error={errors.city}>
                  <Input
                    id="st-city"
                    value={city}
                    autoComplete="address-level2"
                    onChange={(e) => setCity(e.target.value)}
                  />
                </FormField>
                <p className="hint">This organizer page is your organization. Your events are hosted by it.</p>
              </>
            )}
            <div className="st-actions">
              <Button variant="ghost" onClick={() => setStep(0)} disabled={saving}>
                Back
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Adding…" : `Add ${label}`}
              </Button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="st-body" role="status">
            <div className="st-ready">
              <RoleIcon role={pick} />
              <div className="st-hd">
                <b className="st-name">{label} is ready</b>
                <span className="st-sub">
                  Same account, same login. Nothing about your {roleLabel(here)} side changed.
                </span>
              </div>
            </div>
            <div className="st-switcher">
              <span className="st-cap">Your menu now has a switcher</span>
              {menu.map((r) => (
                <span key={r} className={cn("st-mi", r === here && "on")}>
                  <RoleIcon role={r} size="sm" />
                  <span className="st-grow">{roleLabel(r)}</span>
                  {r === here && <Icons.check size={16} />}
                </span>
              ))}
              <span className="st-mi">
                <RoleIcon role={pick} size="sm" />
                <span className="st-grow">{label}</span>
                <span className="chip k-soft-blue">New</span>
              </span>
            </div>
            <ul className="st-checks">
              <li>
                <Icons.check size={16} />
                {KEEPS[here]} stay in {roleLabel(here)}.
              </li>
              <li>
                <Icons.check size={16} />
                {user.loginRole === "last"
                  ? "Next login opens the role you used last."
                  : `Next login still opens ${roleLabel(user.loginRole)}, as set in Roles.`}
              </li>
              <li>
                <Icons.check size={16} />
                Changed your mind? Hide it in Roles. Nothing gets deleted.
              </li>
            </ul>
            <div className="st-actions st-start">
              <Button onClick={openHome} disabled={saving}>
                Set up {label}
              </Button>
              <Button variant="light" onClick={toRoles} disabled={saving}>
                Back to Roles
              </Button>
            </div>
          </div>
        )}
      </section>
      <p className="st-tip">
        <Icons.home size={16} />
        <span>
          The home screens never ask “add a role?”. You see only the roles you have until you choose to add more, here.
        </span>
      </p>
    </>
  )
}
