"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { NotificationsResponse } from "@linkcraft/contracts"

import type { DashboardRoleConfig } from "@/types/dashboard"
import { dashboardRoles } from "@/config/dashboard"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { cn } from "@/lib/utils"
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

const hrefFor = (role: string, view: string, index: string) =>
  view === index ? `/dashboard/${role}` : `/dashboard/${role}/${view}`

export function DashboardFrame({
  config,
  view,
  children,
}: DashboardFrameProps) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const displayName = user?.name ?? config.user
  const workspaces = dashboardRoles.filter((r) =>
    user?.roles.some((role) => role === r.role)
  )
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [popover, setPopover] = React.useState<
    "notifications" | "account" | null
  >(null)
  const [alerts, setAlerts] = React.useState<NotificationsResponse | null>(null)
  const index = config.nav[0].view
  const current = config.nav.find((n) => n.view === view) ?? config.nav[0]

  React.useEffect(() => {
    if (!user) return
    const pull = () =>
      api.engagement
        .notifications()
        .then(setAlerts)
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

  React.useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".rel")) setPopover(null)
    }
    document.addEventListener("click", close)
    return () => document.removeEventListener("click", close)
  }, [])

  const logOut = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    signOut().catch((error: unknown) => {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    })
  }

  const togglePopover = (name: "notifications" | "account") => () => {
    if (name === "notifications" && popover !== name && alerts?.unread) {
      api.engagement
        .markRead()
        .then(() => setAlerts({ ...alerts, unread: 0 }))
        .catch(() => undefined)
    }
    setPopover((p) => (p === name ? null : name))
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
            <div className="gs">
              <Icons.search size={16} />
              <input type="search" placeholder="Search" aria-label="Search" />
            </div>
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
                <Avatar name={displayName} />
              </button>
              <div className={cn("dpop", popover === "account" && "on")}>
                <h4>
                  {displayName} · {config.subtitle}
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
