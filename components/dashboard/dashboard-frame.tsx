"use client"

/**
 * Shared dashboard shell: sidebar navigation, role switcher, notification polling, and account menu.
 */

import * as React from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import {
  isSignupRole,
  type NotificationsResponse,
  type RoleSummaryView,
} from "@linkcraft/contracts"

import type { DashboardNavItem, DashboardRoleConfig } from "@/types/dashboard"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Avatar } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/components/auth/auth-provider"
import { Icons } from "@/components/icons"
import { Logo } from "@/components/site-header"
import { AccountMenu } from "@/components/dashboard/shell/account-menu"
import {
  RoleBlock,
  RoleChips,
  RoleRows,
  shortSubtitle,
} from "@/components/dashboard/shell/roles"
import { NavSection } from "@/components/dashboard/shell/side-nav"
import { NotificationsMenu } from "@/components/dashboard/shell/notifications"
import { setNavigate } from "@/lib/dashboard-live/common"

interface DashboardFrameProps {
  config: DashboardRoleConfig
  children: React.ReactNode
}

type Popover = "notifications" | "account" | null

const SETTINGS_TABS: Record<string, string> = {
  profile: "Profile",
  security: "Login and security",
  roles: "Roles",
  "add-role": "Roles",
  "company-events": "Company and events",
  notifications: "Notifications",
  privacy: "Privacy",
}

const MERGED_VIEW: Record<string, string> = {
  profile: "settings?tab=company-events",
  create: "create",
  staff: "staff",
  applications: "staff",
}

const report = (error: unknown) => {
  if (!isReportedGlobally(error)) toast(errorMessage(error))
}

function SettingsTab() {
  const tab = useSearchParams().get("tab") ?? ""
  return SETTINGS_TABS[tab] ?? SETTINGS_TABS.roles
}

export function DashboardFrame({ config, children }: DashboardFrameProps) {
  const router = useRouter()
  const { user, refreshUser, signOut } = useAuth()
  React.useEffect(() => {
    setNavigate((href) => router.push(href))
    return () => setNavigate(null)
  }, [router])
  const params = useParams<{ view?: string[] }>()
  const [roles, setRoles] = React.useState<RoleSummaryView[] | null>(null)
  const [alerts, setAlerts] = React.useState<NotificationsResponse | null>(
    null
  )
  const [alertsFailed, setAlertsFailed] = React.useState(false)
  const [marking, setMarking] = React.useState(false)
  const [popover, setPopover] = React.useState<Popover>(null)
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [leaving, setLeaving] = React.useState(false)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const sideRef = React.useRef<HTMLElement>(null)
  const menuBtnRef = React.useRef<HTMLButtonElement>(null)
  const meBtnRef = React.useRef<HTMLButtonElement>(null)
  const activated = React.useRef<string | null>(null)
  const seen = React.useRef(-1)

  const userId = user?.id
  const userName = user?.name ?? ""
  const index = config.nav[0].view
  const view = params.view?.[0] ?? index
  const routes = new Map(
    config.nav.filter((n) => !n.href).map((n) => [n.view, n] as const)
  )
  const current = routes.get(view) ?? config.nav[0]
  const pathFor = (v: string) =>
    v === index ? `/dashboard/${config.role}` : `/dashboard/${config.role}/${v}`
  const hrefOf = (n: DashboardNavItem) => n.href ?? pathFor(n.view)

  const loadRoles = React.useCallback(
    () =>
      api.profiles.roles().then(
        (res) => setRoles(res.roles),
        () => setRoles((prev) => prev ?? [])
      ),
    []
  )

  React.useEffect(() => {
    if (!user || activated.current === config.role) return
    activated.current = config.role
    const ready =
      user.lastRole === config.role
        ? Promise.resolve()
        : api.profiles
            .setActiveRole(config.role)
            .then(() => void refreshUser())
    void ready.catch(report).then(loadRoles)
  }, [user, config.role, refreshUser, loadRoles])

  React.useEffect(() => {
    const changed = () => {
      void refreshUser()
      void loadRoles()
    }
    window.addEventListener("focus", loadRoles)
    window.addEventListener("linkcraft:roles-changed", changed)
    return () => {
      window.removeEventListener("focus", loadRoles)
      window.removeEventListener("linkcraft:roles-changed", changed)
    }
  }, [loadRoles, refreshUser])

  const pullAlerts = React.useCallback(
    () =>
      api.engagement.notifications().then(
        (res) => {
          if (seen.current >= 0 && res.unread > seen.current) void loadRoles()
          seen.current = res.unread
          setAlerts(res)
          setAlertsFailed(false)
        },
        () => setAlertsFailed(true)
      ),
    [loadRoles]
  )

  React.useEffect(() => {
    if (!userId) return
    seen.current = -1
    void pullAlerts()
    const timer = setInterval(pullAlerts, 30_000)
    return () => clearInterval(timer)
  }, [userId, pullAlerts])

  React.useEffect(() => {
    setSidebarOpen(false)
    setPopover(null)
    window.scrollTo(0, 0)
  }, [view, config.role])

  React.useEffect(() => {
    if (sidebarOpen) sideRef.current?.querySelector<HTMLElement>("a")?.focus()
  }, [sidebarOpen])

  React.useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".sh-rel")) setPopover(null)
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (sideRef.current?.contains(document.activeElement)) {
          menuBtnRef.current?.focus()
        }
        setPopover(null)
        setSidebarOpen(false)
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    document.addEventListener("click", close)
    document.addEventListener("keydown", keys)
    return () => {
      document.removeEventListener("click", close)
      document.removeEventListener("keydown", keys)
    }
  }, [])

  const logOut = () => {
    if (leaving) return
    setLeaving(true)
    signOut().catch((error: unknown) => {
      setLeaving(false)
      report(error)
    })
  }

  const togglePopover = (name: "notifications" | "account") => () => {
    if (name === "notifications" && popover !== name) void pullAlerts()
    setPopover((p) => (p === name ? null : name))
  }

  const markAllRead = () => {
    if (marking || !alerts) return
    const before = alerts
    setMarking(true)
    setAlerts({
      ...before,
      unread: 0,
      items: before.items.map((n) => ({ ...n, read: true })),
    })
    api.engagement
      .markRead()
      .then(() => {
        seen.current = 0
      })
      .catch((error: unknown) => {
        setAlerts(before)
        report(error)
      })
      .finally(() => setMarking(false))
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = search.trim()
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore")
  }

  const mergedInto = roles?.find((r) => r.role === config.role)?.mergedInto
  React.useEffect(() => {
    if (mergedInto) router.replace(`/dashboard/${mergedInto}/${MERGED_VIEW[view] ?? "manage"}`)
  }, [mergedInto, view, router])

  const mustOnboard = Boolean(
    user &&
      isSignupRole(config.role) &&
      user.roles.includes(config.role) &&
      !user.onboardedRoles.includes(config.role)
  )
  React.useEffect(() => {
    if (mustOnboard) router.replace(`/onboarding?role=${config.role}`)
  }, [mustOnboard, router, config.role])
  if (mustOnboard || mergedInto) {
    return (
      <p className="mut lc-onb-shell" aria-busy="true">
        {mergedInto ? "Opening your company events…" : "Opening your setup…"}
      </p>
    )
  }

  const counts = new Map<string, number>()
  for (const n of alerts?.items ?? []) {
    if (n.read) continue
    const path = n.link.split("?")[0]
    counts.set(path, (counts.get(path) ?? 0) + 1)
  }

  const byRole = new Map(roles?.map((r) => [r.role, r] as const))
  const mine = byRole.get(config.role)
  const switchable =
    roles?.filter(
      (r) => r.role === config.role || (!r.hidden && !r.mergedInto)
    ) ?? []
  const roleLabel = mine?.label ?? config.label
  const orgName =
    mine && mine.subtitle !== userName ? shortSubtitle(mine.subtitle) : ""
  const crumbRole = orgName ? `${roleLabel} · ${orgName}` : roleLabel
  const hostsEvents = byRole.get("organizer")?.mergedInto === "company"
  const eventsOrg = mine?.subtitle.split(" · ")[1]
  const eventsLabel = eventsOrg ? `${eventsOrg} · events` : "Events"

  const sections = new Map<string, DashboardNavItem[]>()
  for (const n of config.nav) {
    if (n.hidden) continue
    const key = n.section ?? "tools"
    const list = sections.get(key)
    if (list) list.push(n)
    else sections.set(key, [n])
  }
  const section = (name: string) => sections.get(name) ?? []
  const navProps = { active: current.view, hrefOf, counts }
  const settingsHref = routes.has("settings") ? pathFor("settings") : undefined
  const profileHref = routes.has("profile") ? pathFor("profile") : undefined

  return (
    <div className="sh-app">
      <aside
        ref={sideRef}
        className={cn("sh-side", sidebarOpen && "o")}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setSidebarOpen(false)
        }}
      >
        <Logo />
        {roles === null ? (
          <Skeleton className="sh-role-skel" aria-hidden="true" />
        ) : switchable.length > 1 ? (
          <div className="sh-roles" role="group" aria-label="Your roles">
            <RoleRows
              roles={switchable}
              current={config.role}
              userName={userName}
            />
          </div>
        ) : (
          <RoleBlock
            role={config.role}
            label={roleLabel}
            subtitle={mine ? shortSubtitle(mine.subtitle) : ""}
          />
        )}
        <NavSection
          label={`${roleLabel} tools`}
          heading
          items={section("tools")}
          {...navProps}
        />
        {hostsEvents && (
          <NavSection
            label={eventsLabel}
            heading
            items={section("events")}
            {...navProps}
          />
        )}
        <NavSection
          label="Shared in every role"
          heading
          items={section("shared")}
          {...navProps}
        />
        <span className="sh-grow" />
        <NavSection
          label="Account"
          items={section("account")}
          className="sh-account"
          {...navProps}
        />
      </aside>

      <div className="sh-col">
        <header className="sh-top">
          <button
            type="button"
            ref={menuBtnRef}
            className="sh-ib sh-menu-btn"
            aria-label="Menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <Icons.list size={18} />
          </button>
          <nav className="sh-crumb" aria-label="Breadcrumb">
            <span>{current.view === "settings" ? "Settings" : crumbRole}</span>
            <span aria-hidden="true">/</span>
            <b>
              {current.view === "settings" ? (
                <React.Suspense fallback={SETTINGS_TABS.profile}>
                  <SettingsTab />
                </React.Suspense>
              ) : (
                current.title
              )}
            </b>
          </nav>
          <form className="sh-search" role="search" onSubmit={handleSearch}>
            <Icons.search size={16} />
            <input
              ref={searchRef}
              type="search"
              placeholder="Search jobs, events, people…"
              aria-label="Search jobs, events, people"
              aria-keyshortcuts="Meta+K Control+K"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <kbd className="sh-kbd">⌘K</kbd>
          </form>
          <NotificationsMenu
            alerts={alerts}
            failed={alertsFailed}
            open={popover === "notifications"}
            marking={marking}
            fallbackHref={pathFor(index)}
            onToggle={togglePopover("notifications")}
            onClose={() => setPopover(null)}
            onRetry={() => pullAlerts()}
            onMarkAll={markAllRead}
          />
          <div
            className="sh-rel"
            onKeyDown={(e) => {
              if (e.key === "Escape") meBtnRef.current?.focus()
            }}
          >
            <button
              ref={meBtnRef}
              type="button"
              className="sh-me"
              aria-label={`Account menu for ${userName}`}
              aria-expanded={popover === "account"}
              aria-controls="sh-account"
              onClick={togglePopover("account")}
            >
              <Avatar name={userName} />
            </button>
            {popover === "account" && (
              <AccountMenu
                name={userName}
                email={user?.email ?? ""}
                roles={switchable}
                current={config.role}
                settingsHref={settingsHref}
                profileHref={profileHref}
                leaving={leaving}
                onLogOut={logOut}
                onClose={() => setPopover(null)}
              />
            )}
          </div>
        </header>
        <main id="main" className="sh-main" inert={sidebarOpen}>
          {switchable.length > 1 && (
            <RoleChips roles={switchable} current={config.role} />
          )}
          {config.banner && (
            <div
              className={cn(
                "dnote",
                config.banner.tone === "warn" && "warn"
              )}
            >
              {config.banner.text}
            </div>
          )}
          {children}
        </main>
      </div>
      <div
        className={cn("sh-scrim", sidebarOpen && "on")}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      />
    </div>
  )
}
