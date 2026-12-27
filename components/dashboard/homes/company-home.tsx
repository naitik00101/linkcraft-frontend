"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import type { AuthUser, ListingView, OrgView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { initials } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/components/icons"
import { IdentityCard, toneFor, type StatItem } from "@/components/kit"

import { AttendingCard, EventsOrgCard } from "./company/events-cards"
import { loadCompanyHome, type CompanyHomeData } from "./company/load"
import { OpportunitiesCard } from "./company/opportunities-card"
import { PipelineCard } from "./company/pipeline-card"
import { TalentCard } from "./company/talent-card"

export interface CompanyHomeProps {
  user: AuthUser
}

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; data: CompanyHomeData }

function TrustBadge({ org, onRequested }: { org: OrgView; onRequested: () => void }) {
  const [busy, setBusy] = useState(false)

  if (org.trust === "verified") {
    return (
      <Badge variant="success" className="k-verified">
        <Icon name="verified" size={13} />
        Verified
      </Badge>
    )
  }
  if (org.trust === "pending") {
    return (
      <Badge variant="warning" className="k-verified">
        <Icon name="shield" size={13} />
        Verified badge in review
      </Badge>
    )
  }

  const request = async () => {
    setBusy(true)
    try {
      const result = await api.orgs.requestVerification("company")
      onRequested()
      toast(result.message)
    } catch (e) {
      toast(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <button type="button" className="btn l sm" onClick={request} disabled={busy}>
      <Icon name="shield" size={14} />
      {busy ? "Requesting…" : "Get verified"}
    </button>
  )
}

const eventDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })

function statsOf(data: CompanyHomeData): StatItem[] {
  const open = data.listings.filter((l) => l.status === "open").length
  const closed = data.listings.filter((l) => l.status === "closed").length
  const stats: StatItem[] = [
    { value: String(open), label: `Open opportunities · ${closed} closed` },
    { value: String(data.newApplicants), label: "New applicants" },
    { value: String(data.inConversation), label: "In conversation" },
  ]
  if (data.eventsOrg && data.nextEvent) {
    stats.push({
      value: String(data.nextEvent.registeredCount),
      hint: `/${data.nextEvent.capacity}`,
      label: `${data.eventsOrg.name}, ${eventDay(data.nextEvent.startsAt)}`,
    })
  }
  return stats
}

export function CompanyHome({ user }: CompanyHomeProps) {
  const [state, setState] = useState<State>({ status: "loading" })

  const load = useCallback(async () => {
    setState({ status: "loading" })
    try {
      const data = await loadCompanyHome()
      setState(data ? { status: "ready", data } : { status: "empty" })
    } catch (e) {
      setState({ status: "error", message: errorMessage(e) })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const update = (patch: (data: CompanyHomeData) => CompanyHomeData) =>
    setState((s) => (s.status === "ready" ? { status: "ready", data: patch(s.data) } : s))

  const onClosed = (closed: ListingView) =>
    update((d) => ({ ...d, listings: d.listings.map((l) => (l.id === closed.id ? closed : l)) }))

  if (state.status === "loading") {
    return (
      <div className="ch-home" role="status" aria-label="Loading company home">
        <Skeleton className="ch-skel-hero" />
        <div className="ch-cols">
          <Skeleton className="ch-skel-card" />
          <Skeleton className="ch-skel-card" />
        </div>
      </div>
    )
  }

  if (state.status === "error") {
    return (
      <div className="ch-home">
        <div className="empty" role="alert">
          <h3>Could not load your company home</h3>
          <p>{state.message}</p>
          <button type="button" className="btn" onClick={() => void load()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (state.status === "empty") {
    return (
      <div className="ch-home">
        <div className="empty">
          <Icon name="building" />
          <h3>Create your company page</h3>
          <p>Add your company name, city and category. Then you can post opportunities and find talent.</p>
          <Link className="btn" href="/dashboard/company/profile">
            Create your company page
          </Link>
        </div>
      </div>
    )
  }

  const { data } = state
  const { org } = data

  return (
    <div className="ch-home">
      <IdentityCard
        initials={initials(org.name)}
        tone={toneFor(org.name)}
        title={org.name}
        badge={
          <TrustBadge
            org={org}
            onRequested={() => update((d) => ({ ...d, org: { ...d.org, trust: "pending" } }))}
          />
        }
        lede="Hiring, talent and events for your company."
        meta={[org.category, org.city, `Owner: ${user.name}`].filter(Boolean)}
        actions={
          <>
            <Link className="btn l" href="/dashboard/company/talent">
              <Icon name="search" size={16} />
              Find talent
            </Link>
            <Link className="btn" href="/dashboard/company/post">
              <Icon name="plus" size={16} />
              Post opportunity
            </Link>
          </>
        }
        stats={statsOf(data)}
      />
      <div className="ch-cols">
        <OpportunitiesCard listings={data.listings} newByListing={data.newByListing} onClosed={onClosed} />
        <PipelineCard pipeline={data.pipeline} />
      </div>
      <div className="ch-cols">
        <TalentCard listing={data.pipeline?.listing ?? null} freelancers={data.freelancers} />
        <div className="ch-side">
          <EventsOrgCard company={org} eventsOrg={data.eventsOrg} nextEvent={data.nextEvent} />
          <AttendingCard attending={data.attending} />
        </div>
      </div>
    </div>
  )
}
