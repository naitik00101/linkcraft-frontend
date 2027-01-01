"use client"

import * as React from "react"
import Link from "next/link"
import type { MyProfileView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { initials, shortPlace } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Icon } from "@/components/icons"
import { IdentityCard, SkillChips, Switch, toneFor, type StatItem } from "@/components/kit"

import { PROJECT_LIMIT, SERVICE_LIMIT } from "./limits"

export interface ProfileCardProps {
  profile: MyProfileView
  proposalsOut: string
  viewsThisWeek: string
}

export function ProfileCard({ profile, proposalsOut, viewsThisWeek }: ProfileCardProps) {
  const [isPublic, setIsPublic] = React.useState(profile.isPublic)
  const [pending, setPending] = React.useState(false)
  const hasHeadline = Boolean(profile.headline.trim())
  const live = isPublic && hasHeadline

  const toggle = async (next: boolean) => {
    setPending(true)
    setIsPublic(next)
    try {
      await api.profiles.update({ isPublic: next })
    } catch (error) {
      setIsPublic(!next)
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  const stats: StatItem[] = [
    { value: `${profile.projects.length} of ${PROJECT_LIMIT}`, label: "Portfolio projects" },
    { value: `${profile.services.length} of ${SERVICE_LIMIT}`, label: "Services" },
    { value: proposalsOut, label: "Proposals out" },
    { value: viewsThisWeek, label: "Companies viewed you this week" },
  ]

  return (
    <IdentityCard
      kind="person"
      initials={initials(profile.name)}
      tone={toneFor(profile.name)}
      title={profile.name}
      available={Boolean(profile.availability)}
      badge={profile.availability ? <Badge variant="success">{profile.availability}</Badge> : undefined}
      lede={profile.headline || profile.about}
      meta={[shortPlace(profile), profile.category, profile.rate ? `Rate: ${profile.rate}` : ""]}
      stats={stats}
      actions={
        <>
          {live ? (
            <Link className={buttonVariants({ variant: "light" })} href={`/freelancers/${profile.slug}`}>
              <Icon name="eye" size={16} />
              View public profile
            </Link>
          ) : (
            <span className="fh-hint">
              {hasHeadline
                ? "Your public profile is not live while the directory listing is off."
                : "Add a headline to publish your public profile."}
            </span>
          )}
          <Link className={buttonVariants()} href="/dashboard/freelancer/profile">
            <Icon name="pen" size={16} />
            Edit profile
          </Link>
        </>
      }
    >
      <SkillChips skills={profile.skills} />
      <div className="fh-note">
        <span className="fh-tile" aria-hidden="true">
          <Icon name="search" size={16} />
        </span>
        <span className="fh-note-text">
          <b>Listed in the Freelancers directory</b>
          <span>
            {isPublic
              ? "On. Companies can find you in Find talent."
              : "Off. Your profile is hidden from Find talent."}
          </span>
        </span>
        <Switch
          checked={isPublic}
          onChange={toggle}
          disabled={pending}
          label="List me in the Freelancers directory"
        />
      </div>
    </IdentityCard>
  )
}
