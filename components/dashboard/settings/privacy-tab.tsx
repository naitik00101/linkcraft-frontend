"use client"

import * as React from "react"
import Link from "next/link"
import type { AuthUser, MyProfileView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { useApi } from "@/hooks/use-api"
import { Icons } from "@/components/icons"
import { Switch } from "@/components/kit"
import { SettingsCard } from "@/components/dashboard/settings/tabs/settings-card"
import { TabState } from "@/components/dashboard/settings/tabs/tab-state"

export interface PrivacyTabProps {
  user: AuthUser
}

export function PrivacyTab({ user }: PrivacyTabProps) {
  const roles = new Set(user.roles)
  const freelancer = roles.has("freelancer")
  const hasOrgs = roles.has("company") || roles.has("organizer")
  const { data, error, loading, reload } = useApi(
    () =>
      Promise.all([
        api.profiles.mine(),
        hasOrgs ? api.orgs.mine("company") : Promise.resolve(null),
        hasOrgs ? api.orgs.mine("organizer") : Promise.resolve(null),
      ]),
    [user.id, hasOrgs]
  )
  const [profile, setProfile] = React.useState<MyProfileView | null>(null)
  const [pending, setPending] = React.useState(false)

  if (!data) {
    return <TabState error={loading ? null : error} onRetry={reload} />
  }

  const [loaded, company, organizer] = data
  const me = profile ?? loaded

  const setListed = async (isPublic: boolean) => {
    setProfile({ ...me, isPublic })
    setPending(true)
    try {
      setProfile(await api.profiles.update({ isPublic }))
    } catch (e) {
      setProfile(me)
      toast(errorMessage(e))
    } finally {
      setPending(false)
    }
  }

  const pages = [
    freelancer && me.isPublic && {
      label: "Freelancer profile",
      href: `/freelancers/${me.slug}`,
    },
    company && { label: company.name, href: `/companies/${company.slug}` },
    organizer && { label: organizer.name, href: `/organizers/${organizer.slug}` },
  ].filter((p): p is { label: string; href: string } => Boolean(p))

  return (
    <div className="stx-stack">
      {freelancer && (
        <SettingsCard title="Freelancer directory">
          <div className="stx-pref stx-body">
            <span className="stx-hd stx-grow">
              <b>Show me in the freelancer directory</b>
              <span className="stx-sub">
                Companies can find your profile and invite you to work.
              </span>
            </span>
            <Switch
              id="pv_listed"
              label="Show me in the freelancer directory"
              checked={me.isPublic}
              disabled={pending}
              onChange={setListed}
            />
          </div>
        </SettingsCard>
      )}

      <SettingsCard title="What is public" sub="Anyone can open these pages.">
        {pages.length === 0 ? (
          <p className="stx-body stx-sub">You have no public pages.</p>
        ) : (
          <div className="stx-body stx-links">
            {pages.map((p) => (
              <Link key={p.href} className="stx-mi" href={p.href}>
                <Icons.globe size={16} />
                {p.label}
              </Link>
            ))}
          </div>
        )}
      </SettingsCard>

      <p className="stx-tip">
        <Icons.shield size={16} />
        <span>
          Hiding a role only removes it from your menus. It never deletes its
          data, and you can show it again any time.
        </span>
      </p>
    </div>
  )
}
