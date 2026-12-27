"use client"

import * as React from "react"
import Link from "next/link"
import type {
  AuthUser,
  CompanyEventsOrgDto,
  OrgView,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { initials } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { useApi } from "@/hooks/use-api"
import { useAuth } from "@/components/auth/auth-provider"
import { Icons } from "@/components/icons"
import { Mark, toneFor } from "@/components/kit"
import { buttonVariants } from "@/components/ui/button"
import { EventsOrgForm } from "@/components/dashboard/settings/tabs/events-org-form"
import { SettingsCard } from "@/components/dashboard/settings/tabs/settings-card"
import { TabState } from "@/components/dashboard/settings/tabs/tab-state"

export interface CompanyEventsTabProps {
  user: AuthUser
}

const MENU = [
  { label: "Manage events", href: "/dashboard/company/manage", icon: Icons.calendar },
  { label: "Registrations", href: "/dashboard/company/registrations", icon: Icons.list },
  { label: "Crew", href: "/dashboard/company/staff", icon: Icons.userplus },
]

const TRUST_LABEL: Record<OrgView["trust"], string> = {
  unverified: "Not verified",
  pending: "Verified badge in review",
  verified: "Verified",
}

function EventsMenu() {
  return (
    <div className="stx-menu">
      <span className="stx-sub">In your Company menu</span>
      {MENU.map(({ label, href, icon: Icon }) => (
        <Link key={href} className="stx-mi" href={href}>
          <Icon size={16} />
          {label}
        </Link>
      ))}
    </div>
  )
}

function NoCompanyNote() {
  return (
    <p className="stx-tip">
      <Icons.ticket size={16} />
      <span>
        No company? People who only run events sign up as Organizer and get
        their own organization straight away.
      </span>
      <Link href="?tab=add-role&role=organizer">Add the Organizer role</Link>
    </p>
  )
}

export function CompanyEventsTab({ user }: CompanyEventsTabProps) {
  const { refreshUser } = useAuth()
  const { data, error, loading, reload } = useApi(
    () =>
      Promise.all([api.orgs.mine("company"), api.orgs.mine("organizer")]),
    [user.id]
  )
  const [saved, setSaved] = React.useState<OrgView | null>(null)
  const [created, setCreated] = React.useState(false)

  if (loading && !data) return <TabState error={null} onRetry={reload} />
  if (!data) return <TabState error={error} onRetry={reload} />

  const [company, loaded] = data
  const eventsOrg = saved ?? (loaded?.parent ? loaded : null)

  if (!company) {
    return (
      <div className="stx-stack">
        <SettingsCard
          title="Company page"
          sub="An events organization belongs to a company page."
        >
          <div className="stx-body">
            <p className="stx-sub">You have no company page yet.</p>
            <Link className={buttonVariants()} href="/dashboard/company/profile">
              Set up company page
            </Link>
          </div>
        </SettingsCard>
        <NoCompanyNote />
      </div>
    )
  }

  const create = async (dto: CompanyEventsOrgDto) => {
    const org = await api.orgs.createCompanyEvents(dto)
    setSaved(org)
    setCreated(true)
    await refreshUser()
    window.dispatchEvent(new Event("linkcraft:roles-changed"))
  }

  const update = async (dto: CompanyEventsOrgDto) => {
    const org = await api.orgs.update({ kind: "organizer", ...dto })
    setSaved(org)
    toast("Events organization saved")
  }

  const meta = ["Company page", company.category, company.city]
    .filter(Boolean)
    .join(" · ")

  return (
    <div className="stx-stack">
      <section className="stx-card stx-row" aria-label="Company page">
        <Mark text={initials(company.name)} tone={toneFor(company.name)} size="xl" square />
        <div className="stx-hd stx-grow">
          <b className="stx-name">{company.name}</b>
          <span className="stx-sub">{meta}</span>
        </div>
        <span className="stx-chip">{TRUST_LABEL[company.trust]}</span>
        <Link
          className={buttonVariants({ variant: "light", size: "sm" })}
          href="/dashboard/company/profile"
        >
          Edit company page
        </Link>
      </section>

      <SettingsCard
        title="Events organization"
        sub={`Host events as part of ${company.name}. One organization per company.`}
        aside={!eventsOrg && <span className="stx-chip">Optional</span>}
      >
        {created && eventsOrg ? (
          <div className="stx-body" role="status">
            <div className="stx-note stx-plain">
              <span className="k-tile k-soft-green" aria-hidden="true">
                <Icons.check size={18} />
              </span>
              <span className="stx-hd">
                <b>{eventsOrg.name} is ready</b>
                <span className="stx-sub">
                  Events organization inside {company.name}
                </span>
              </span>
            </div>
            <EventsMenu />
            <div className="stx-actions">
              <Link className={buttonVariants()} href="/dashboard/company/create">
                Create first event
              </Link>
              <Link
                className={buttonVariants({ variant: "light" })}
                href="/dashboard/company"
              >
                Back to Company home
              </Link>
            </div>
          </div>
        ) : eventsOrg ? (
          <>
            <EventsOrgForm
              key={eventsOrg.id}
              mode="edit"
              company={company.name}
              defaults={{
                name: eventsOrg.name,
                city: eventsOrg.city,
                about: eventsOrg.about,
              }}
              onSubmit={update}
            />
            <div className="stx-body stx-split">
              <EventsMenu />
              <div className="stx-actions">
                <Link className={buttonVariants()} href="/dashboard/company/create">
                  Create event
                </Link>
                <Link
                  className={buttonVariants({ variant: "light" })}
                  href={`/organizers/${eventsOrg.slug}`}
                >
                  View public page
                </Link>
              </div>
            </div>
          </>
        ) : (
          <EventsOrgForm
            mode="create"
            company={company.name}
            defaults={{ name: "", city: company.city, about: "" }}
            onSubmit={create}
          />
        )}
      </SettingsCard>
      <NoCompanyNote />
    </div>
  )
}
