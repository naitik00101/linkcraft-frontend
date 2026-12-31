"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import type { AuthUser } from "@linkcraft/contracts"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/icons"
import { Loader } from "@/components/ui/loader"
import { AddRoleTab } from "@/components/dashboard/settings/add-role-tab"
import { CompanyEventsTab } from "@/components/dashboard/settings/company-events-tab"
import { NotificationsTab } from "@/components/dashboard/settings/notifications-tab"
import { PrivacyTab } from "@/components/dashboard/settings/privacy-tab"
import { ProfileTab } from "@/components/dashboard/settings/profile-tab"
import { RolesTab } from "@/components/dashboard/settings/roles-tab"
import { SecurityTab } from "@/components/dashboard/settings/security-tab"

type TabId =
  | "profile"
  | "security"
  | "roles"
  | "add-role"
  | "company-events"
  | "notifications"
  | "privacy"

interface TabDef {
  id: TabId
  label: string
  icon: IconName
  render: (user: AuthUser) => React.ReactNode
}

const TABS: TabDef[] = [
  { id: "profile", label: "Profile", icon: "user", render: (user) => <ProfileTab user={user} /> },
  { id: "security", label: "Login and security", icon: "lock", render: (user) => <SecurityTab user={user} /> },
  { id: "roles", label: "Roles", icon: "layers", render: (user) => <RolesTab user={user} /> },
  { id: "company-events", label: "Company and events", icon: "building", render: (user) => <CompanyEventsTab user={user} /> },
  { id: "notifications", label: "Notifications", icon: "bell", render: (user) => <NotificationsTab user={user} /> },
  { id: "privacy", label: "Privacy", icon: "shield", render: (user) => <PrivacyTab user={user} /> },
]

const LEDE = {
  roles:
    "The things you do once in a while live here, not on your home: adding a role, hiding one, and where you land at login.",
  addRole:
    "Adding a role happens here, never on your home. Your home stays about what you do every day.",
}

export interface SettingsPageProps {
  user: AuthUser
}

function SettingsBody({ user }: SettingsPageProps) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const company = user.roles.includes("company")
  const tabs = company ? TABS : TABS.filter((t) => t.id !== "company-events")
  const asked = params.get("tab")
  const addRole = asked === "add-role"
  const tab = tabs.find((t) => t.id === asked) ?? TABS[2]
  const navOn: TabId = addRole ? "roles" : tab.id

  const open = (id: TabId) => router.replace(`${pathname}?tab=${id}`)

  return (
    <div className="st-page">
      <div className="st-head">
        <h1 className="st-title">Settings</h1>
        <p className="st-lede">{addRole ? LEDE.addRole : LEDE.roles}</p>
      </div>
      <div className="st-layout">
        <nav className="st-nav" aria-label="Settings sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={cn("st-ni", navOn === t.id && "on")}
              aria-current={navOn === t.id ? "page" : undefined}
              onClick={() => open(t.id)}
            >
              <Icon name={t.icon} size={17} />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="st-main">
          {addRole ? <AddRoleTab user={user} /> : tab.render(user)}
        </div>
      </div>
    </div>
  )
}

export function SettingsPage(props: SettingsPageProps) {
  return (
    <React.Suspense fallback={<Loader />}>
      <SettingsBody {...props} />
    </React.Suspense>
  )
}
