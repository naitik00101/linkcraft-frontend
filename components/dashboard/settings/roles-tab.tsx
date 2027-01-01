"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  SIGNUP_ROLES,
  type AuthUser,
  type LoginRole,
  type RolePrefsDto,
  type RoleSummaryView,
  type RolesResponse,
  type SignupRole,
  type UserRole,
} from "@linkcraft/contracts"

import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { cn } from "@/lib/utils"
import { useApi } from "@/hooks/use-api"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth/auth-provider"
import { Icon, Icons } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { RadioCard, RoleIcon, Switch, roleIcon, roleLabel, roleTone } from "@/components/kit"

const ROLE_DESC: Record<SignupRole, string> = {
  member: "Applications, event work and messages",
  freelancer: "Profile, portfolio, services and proposals",
  company: "Jobs, applicants and Find talent",
  organizer: "Events, paid roles and crew",
}

export const ADD_DESC: Record<SignupRole, string> = {
  member: "Apply to jobs, projects and collaborations, and track every application",
  freelancer: "Show a portfolio and services, and send proposals to projects",
  company: "Post jobs and projects, manage applicants and find freelancers",
  organizer: "Run events and hire paid crew",
}

export const reportError = (error: unknown) => {
  if (!isReportedGlobally(error)) toast(errorMessage(error))
}

export const rolesChanged = () =>
  window.dispatchEvent(new Event("linkcraft:roles-changed"))

const titleOf = (r: RoleSummaryView, userName: string) =>
  r.subtitle && r.subtitle !== userName ? `${r.label} · ${r.subtitle}` : r.label

export interface RolesTabProps {
  user: AuthUser
}

export function RolesTab({ user }: RolesTabProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { refreshUser } = useAuth()
  const { data, error, loading, ready, reload } = useApi(
    () => api.profiles.roles(),
    [user.id]
  )
  const [saved, setSaved] = React.useState<RolesResponse | null>(null)
  const [pending, setPending] = React.useState(false)
  const [warn, setWarn] = React.useState(false)
  const current = saved ?? data

  if (!ready || (loading && !current)) return <Loader />
  if (error && !current) {
    return (
      <div className="dnote warn" role="alert">
        {error} <Button size="sm" onClick={reload}>Try again</Button>
      </div>
    )
  }
  if (!current) return null

  const byRole = new Map(current.roles.map((r) => [r.role, r]))
  const rows = current.roles.filter((r) => r.role !== "admin" && !r.mergedInto)
  const shown = rows.filter((r) => !r.hidden)
  const company = byRole.get("company")
  const merged = current.roles.find((r) => r.mergedInto === "company")
  const missing = SIGNUP_ROLES.filter((role) => !byRole.has(role))
  const last = current.lastRole && byRole.get(current.lastRole)
  const choices = shown.flatMap((r) =>
    r.role === "admin" ? [] : [{ role: r.role, title: `Always ${titleOf(r, user.name)}` }]
  )

  const save = async (dto: RolePrefsDto, next: RolesResponse) => {
    const prev = current
    setSaved(next)
    setPending(true)
    try {
      setSaved(await api.profiles.updateRolePrefs(dto))
      await refreshUser()
      rolesChanged()
    } catch (err) {
      setSaved(prev)
      reportError(err)
    } finally {
      setPending(false)
    }
  }

  const toggle = (role: UserRole, show: boolean) => {
    if (!show && !shown.some((r) => r.role !== role)) {
      setWarn(true)
      return
    }
    setWarn(false)
    const roles = current.roles.map((r) =>
      r.role === role ? { ...r, hidden: !show } : r
    )
    const hiddenRoles = roles.flatMap((r) =>
      r.hidden && r.role !== "admin" ? [r.role] : []
    )
    void save({ hiddenRoles }, { ...current, roles })
  }

  const pickLogin = (loginRole: LoginRole) =>
    void save({ loginRole }, { ...current, loginRole })

  const open = (query: string) => router.replace(`${pathname}?${query}`)

  const describe = (r: RoleSummaryView) =>
    r.role === "company" && merged
      ? `${ROLE_DESC.company}, plus ${merged.subtitle} for events`
      : r.role === "admin"
        ? ""
        : ROLE_DESC[r.role]

  return (
    <>
      <section className="st-card" aria-labelledby="st-yours">
        <div className="st-ch">
          <div className="st-hd">
            <h2 className="st-cht" id="st-yours">Your roles</h2>
            <span className="st-sub">One account and one login. Switch from the menu at any time.</span>
          </div>
        </div>
        {rows.map((r) => {
          const title = titleOf(r, user.name)
          return (
            <div className="st-row" key={r.role}>
              <RoleIcon role={r.role} />
              <div className="st-hd st-grow">
                <b className="st-name">{title}</b>
                <span className="st-sub">{describe(r)}</span>
              </div>
              <span className={cn("chip", !r.hidden && "k-soft-green")}>
                {r.hidden ? "Hidden" : "In your menu"}
              </span>
              <Switch
                checked={!r.hidden}
                onChange={(next) => toggle(r.role, next)}
                label={`Show ${title} in my menu`}
                disabled={pending}
              />
            </div>
          )
        })}
        {warn && (
          <p className="st-warn" role="status">
            <Icons.flag size={16} />
            <span>
              One role has to stay in your menu, so login has somewhere to land. Show the other role first.
            </span>
          </p>
        )}
        <div className="st-menu">
          <span className="st-sub">Your menu shows:</span>
          {shown.map((r) => (
            <span key={r.role} className={cn("chip", `k-soft-${roleTone(r.role)}`)}>
              <Icon name={roleIcon(r.role)} size={14} />
              {r.label}
            </span>
          ))}
        </div>
        <p className="st-foot">
          <Icons.shield size={16} />
          <span>
            Hiding takes a role out of your menu and switcher. Nothing is deleted: listings, proposals and messages stay, and showing it again brings it all back.
          </span>
        </p>
      </section>

      {shown.length > 1 && (
      <section className="st-card" aria-labelledby="st-login">
        <div className="st-ch">
          <div className="st-hd">
            <h2 className="st-cht" id="st-login">When you log in</h2>
            <span className="st-sub">With two or more roles, LinkCraft opens one for you. No “Which role?” question.</span>
          </div>
        </div>
        <div className="st-picks" role="radiogroup" aria-labelledby="st-login">
          <RadioCard
            name="st-land"
            value="last"
            checked={current.loginRole === "last"}
            onChange={() => pickLogin("last")}
            title="The role I used last"
            description={last ? `Right now that is ${last.label}.` : undefined}
            badge={<span className="chip k-soft-blue st-badge">Recommended</span>}
            disabled={pending}
          />
          {choices.map((c) => (
            <RadioCard
              key={c.role}
              name="st-land"
              value={c.role}
              checked={current.loginRole === c.role}
              onChange={() => pickLogin(c.role)}
              title={c.title}
              disabled={pending}
            />
          ))}
          <p className="hint">
            An email link, like “4 new applicants”, always opens that exact page in the right role.
          </p>
        </div>
      </section>
      )}

      {(missing.length > 0 || company) && (
        <section className="st-card" aria-labelledby="st-add">
          <div className="st-ch">
            <div className="st-hd">
              <h2 className="st-cht" id="st-add">Add a role</h2>
              <span className="st-sub">A new role joins your menu. The roles you have keep all their data.</span>
            </div>
          </div>
          {missing.map((role) => (
            <div className="st-row" key={role}>
              <RoleIcon role={role} />
              <div className="st-hd st-grow">
                <b className="st-name">{roleLabel(role)}</b>
                <span className="st-sub">{ADD_DESC[role]}</span>
              </div>
              <Button size="sm" onClick={() => open(`tab=add-role&role=${role}`)}>
                <Icons.plus size={15} />
                Add {roleLabel(role)}
              </Button>
            </div>
          ))}
          {company && (
            <div className="st-row">
              <RoleIcon role="organizer" />
              <div className="st-hd st-grow">
                <b className="st-name">Host events</b>
                <span className="st-sub">
                  {merged
                    ? `Already set up: ${merged.subtitle}, the events organization inside ${company.subtitle}`
                    : `Let ${company.subtitle} host events through its own events organization`}
                </span>
              </div>
              <Button size="sm" variant="light" onClick={() => open("tab=company-events")}>
                Company and events
              </Button>
            </div>
          )}
        </section>
      )}
    </>
  )
}
