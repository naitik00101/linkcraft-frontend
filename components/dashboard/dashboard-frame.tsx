"use client"

/**
 * Shared dashboard shell: sidebar navigation, workspace switcher, notification polling, and account menu.
 */

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { NotificationsResponse } from "@linkcraft/contracts"

import type { DashboardRoleConfig } from "@/types/dashboard"
import { dashboardRoles } from "@/config/dashboard"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { cn, displayName } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Avatar } from "@/components/ui/avatar"
import { Select } from "@/components/ui/select"
import { Toaster } from "@/components/ui/toaster"
import { useAuth } from "@/components/auth/auth-provider"
import { Icon, Icons } from "@/components/icons"
import { Logo } from "@/components/site-header"

interface DashboardFrameProps {
  config: DashboardRoleConfig
  /** Current view slug. */
  view: string
  children: React.ReactNode
}

// Builds the dashboard route path; the first nav item maps to the role root URL.
const hrefFor = (role: string, view: string, index: string) =>
  view === index ? `/dashboard/${role}` : `/dashboard/${role}/${view}`

// Main layout frame wrapping every dashboard role view with navigation, notifications, and logout.
export function DashboardFrame({
  config,
  view,
  children,
}: DashboardFrameProps) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const userName = user ? displayName(user) || config.user : config.user
  const workspaces = dashboardRoles.filter((r) =>
    user?.roles.some((role) => role === r.role)
  )
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const [popover, setPopover] = React.useState<
    "notifications" | "account" | null
  >(null)
  const [alerts, setAlerts] = React.useState<NotificationsResponse | null>(null)
  const index = config.nav[0].view
  const current = config.nav.find((n) => n.view === view) ?? config.nav[0]

  // Poll unread notifications every 30s while signed in; errors are ignored silently to avoid noisy toasts.
  React.useEffect(() => {
    if (!user) return
    const pull = () =>
      api.engagement
        .notifications()
        .then((res) => {
          // console.debug("[dashboard-frame] notifications polled", { unread: res.unread, count: res.items.length })
          setAlerts(res)
        })
        .catch(() => undefined)
    void pull()
    const timer = setInterval(pull, 30_000)
    return () => clearInterval(timer)
  }, [user])

  // Close the mobile sidebar and popovers after navigating.
  React.useEffect(() => {
    setSidebarOpen(false)
    setPopover(null)
    window.scrollTo(0, 0)
  }, [view, config.role])

  // Dismiss open header popovers whenever the user clicks outside any `.rel` wrapper.
  React.useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".rel")) setPopover(null)
    }
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [])

  // Signs out via auth context and surfaces any non-global error as a toast.
  const logOut = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    // console.debug("[dashboard-frame] signing out")
    signOut().catch((error: unknown) => {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    })
  }

  // Toggles a header popover and marks unread notifications as read when opening the bell menu.
  const togglePopover = (name: "notifications" | "account") => () => {
    if (name === "notifications" && popover !== name && alerts?.unread) {
      // console.debug("[dashboard-frame] marking notifications read", alerts.unread)
      api.engagement
        .markRead()
        .then(() => setAlerts({ ...alerts, unread: 0 }))
        .catch(() => undefined)
    }
    setPopover((p) => (p === name ? null : name))
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = search.trim()
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore")
  }

  return (
    <div className="dbody">
      <div className="ds">
        <aside className={cn("dsb", sidebarOpen && "o")}>
          <Logo />
          <div className="wsw">
            <label htmlFor="ws">Workspace</label>
            <Select
              id="ws"
              value={config.role}
              onChange={(e) => router.push(`/dashboard/${e.target.value}`)}
            >
              {workspaces.map((r) => (
                <option key={r.role} value={r.role}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
          <nav aria-label="Workspace">
            {config.nav.map((n) => (
              <Link
                key={n.view}
                href={hrefFor(config.role, n.view, index)}
                className={n.view === current.view ? "on" : ""}
                aria-current={n.view === current.view ? "page" : undefined}
              >
                <Icon name={n.icon} size={17} />
                {n.title}
              </Link>
            ))}
          </nav>
          <div className="bot">
            <Link href="/">
              <Icons.globe size={17} />
              Public site
            </Link>
            <Link href="/login" onClick={logOut}>
              <Icons.lock size={17} />
              Log out
            </Link>
          </div>
        </aside>

        <div className="dcol">
          <header className="dtop">
            <button
              className="mb"
              aria-label="Menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Icons.list size={18} />
            </button>
            <div className="ttl">
              {config.label} · {current.title}
            </div>
            <form className="gs" role="search" onSubmit={handleSearch}>
              <Icons.search size={16} />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </form>
            <div className="rel">
              <button
                className="ib"
                aria-label="Notifications"
                aria-expanded={popover === "notifications"}
                onClick={togglePopover("notifications")}
              >
                <Icons.bell size={18} />
                {alerts?.unread ? <i className="dot" /> : null}
              </button>
              <div className={cn("dpop", popover === "notifications" && "on")}>
                <h4>Notifications</h4>
                {alerts?.items.length ? (
                  alerts.items.map((n) => (
                    <Link className="nt" key={n.id} href={n.link || "#"}>
                      {n.text}
                      <small>
                        {new Date(n.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </small>
                    </Link>
                  ))
                ) : (
                  <div className="nt">You are all caught up.</div>
                )}
              </div>
            </div>
            <div className="rel">
              <button
                className="me"
                aria-label="Account menu"
                aria-expanded={popover === "account"}
                onClick={togglePopover("account")}
              >
                <Avatar name={userName} />
              </button>
              <div className={cn("dpop", popover === "account" && "on")}>
                <h4>
                  {userName} · {config.subtitle}
                </h4>
                <Link href={hrefFor(config.role, config.nav[1].view, index)}>
                  Profile
                </Link>
                <Link href={hrefFor(config.role, "settings", index)}>
                  Settings
                </Link>
                <Link href="/">Public site</Link>
                <Link href="/login" onClick={logOut}>
                  Log out
                </Link>
              </div>
            </div>
          </header>
          <main className="dmain">
            {config.banner && (
              <div
                className={
                  "dnote" + (config.banner.tone === "warn" ? " warn" : "")
                }
              >
                {config.banner.text}
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
      <div
        className={cn("scrim", sidebarOpen && "on")}
        onClick={() => setSidebarOpen(false)}
      />
      <Toaster />
    </div>
  )
}
