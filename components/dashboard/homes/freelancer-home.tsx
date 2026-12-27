"use client"

import type { AuthUser } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { useApi } from "@/hooks/use-api"

import { CompaniesViewed, Events, Invites, ProjectsForYou, Proposals, Services } from "./freelancer/feeds"
import { LoadState } from "./freelancer/panel"
import { Portfolio } from "./freelancer/portfolio"
import { ProfileCard } from "./freelancer/profile-card"

export interface FreelancerHomeProps {
  user: AuthUser
}

const countOf = (value: number | undefined, failed: boolean): string =>
  value === undefined ? (failed ? "–" : "…") : String(value)

export function FreelancerHome({ user }: FreelancerHomeProps) {
  const profile = useApi(() => api.profiles.mine(), [user.id])
  const proposals = useApi(() => api.applications.mine({ kind: "proposal" }), [user.id])
  const views = useApi(() => api.profiles.profileViews(), [user.id])

  return (
    <div className="fh-main">
      <LoadState state={profile} label="your profile" isEmpty={() => false} empty={null}>
        {(p) => (
          <>
            <ProfileCard
              profile={p}
              proposalsOut={countOf(proposals.data?.total, Boolean(proposals.error))}
              viewsThisWeek={countOf(views.data?.total, Boolean(views.error))}
            />
            <Portfolio projects={p.projects} />
            <div className="fh-cols">
              <div className="fh-col">
                <ProjectsForYou category={p.category} />
                <Proposals state={proposals} />
              </div>
              <div className="fh-col">
                <Invites />
                <CompaniesViewed state={views} />
                <Services services={p.services} />
                <Events />
              </div>
            </div>
          </>
        )}
      </LoadState>
    </div>
  )
}
