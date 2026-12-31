"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  type ApplicationStatus,
  type ApplicationView,
  type AuthUser,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { toOpportunity } from "@/lib/adapters"
import { firstName, initials } from "@/lib/utils"
import { loadHiring, statusLabel, targetHref, targetTitle } from "@/lib/dashboard-live/common"
import { useApi } from "@/hooks/use-api"
import { toast } from "@/hooks/use-toast"
import { JobCard, Mark, StatStrip, toneFor } from "@/components/kit"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/components/icons"
import { ListError } from "@/components/listings/list-state"
import { SaveButton } from "@/components/save-button"
import { useEngagement } from "@/components/engagement-provider"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

export interface MemberHomeProps {
  user: AuthUser
}

type Tone = BadgeProps["variant"]

const APP_TONE: Record<ApplicationStatus, Tone> = {
  applied: "secondary",
  shortlisted: "success",
  in_conversation: "default",
  hired: "success",
  rejected: "destructive",
  withdrawn: "secondary",
}

const FLOW = ["Applied", "Shortlisted", "In conversation", "Hired or Rejected"]

const KIND_LABEL: Record<ApplicationView["kind"], string> = {
  application: "Application",
  proposal: "Proposal",
  staff: "Crew",
}

const greeting = (hour: number) =>
  hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

interface SectionState {
  loading: boolean
  error: string | null
  reload: () => void
}

function Head({ id, title, href, label }: { id: string; title: string; href: string; label: string }) {
  return (
    <div className="mh-ch">
      <h2 className="mh-cht" id={id}>
        {title}
      </h2>
      <Link className="mh-cha" href={href}>
        {label}
      </Link>
    </div>
  )
}

function Feed({
  state,
  count,
  empty,
  action,
  children,
}: {
  state: SectionState
  count: number
  empty: string
  action: { href: string; label: string }
  children: React.ReactNode
}) {
  if (state.error) {
    return (
      <div className="mh-pad">
        <ListError message={state.error} onRetry={state.reload} />
      </div>
    )
  }
  if (state.loading) {
    return (
      <div className="mh-pad" aria-hidden="true">
        <Skeleton className="mh-skel" />
        <Skeleton className="mh-skel" />
      </div>
    )
  }
  if (!count) {
    return (
      <EmptyPlaceholder className="empty-sm">
        <EmptyPlaceholder.Description>{empty}</EmptyPlaceholder.Description>
        <Link href={action.href} className={buttonVariants({ size: "sm", variant: "light" })}>
          {action.label}
        </Link>
      </EmptyPlaceholder>
    )
  }
  return <div className="mh-list">{children}</div>
}

function Hero({ user, category }: { user: AuthUser; category: string }) {
  const router = useRouter()
  const [q, setQ] = React.useState("")
  const now = new Date()
  const pills = [
    category
      ? { label: `${category} jobs`, href: `/explore?tab=job&q=${encodeURIComponent(category)}` }
      : { label: "Jobs", href: "/explore?tab=job" },
    { label: "Projects", href: "/explore?tab=project" },
    { label: "Events", href: "/explore?tab=event", icon: "calendar" as const },
    { label: "Paid event roles", href: "/events?tab=staff", icon: "userplus" as const },
  ]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    router.push(term ? `/explore?q=${encodeURIComponent(term)}` : "/explore")
  }

  return (
    <section className="mh-card mh-hero" aria-labelledby="mh-hi">
      <div className="mh-hello">
        <span className="mh-eyebrow" suppressHydrationWarning>
          {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        </span>
        <h1 id="mh-hi" suppressHydrationWarning>
          {greeting(now.getHours())}, {firstName(user)}
        </h1>
        <p className="mh-lede">Your applications, event work and new matches for you.</p>
      </div>
      <form className="mh-search" role="search" onSubmit={submit}>
        <Icon name="search" size={18} aria-hidden="true" />
        <input
          type="search"
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search jobs, projects and events"
          aria-label="Search jobs, projects and events"
        />
        <Button type="submit" size="sm">
          Search
        </Button>
      </form>
      <div className="mh-pills">
        {pills.map((p) => (
          <Link key={p.label} className="mh-pill" href={p.href}>
            {p.icon && <Icon name={p.icon} size={14} aria-hidden="true" />}
            {p.label}
          </Link>
        ))}
      </div>
    </section>
  )
}

function Applications() {
  const list = useApi(() => loadHiring((query) => api.applications.mine(query), 1), [])
  const [changed, setChanged] = React.useState<Map<string, ApplicationView>>(new Map())
  const items = (list.data?.items ?? [])
    .slice(0, 4)
    .map((a) => changed.get(a.id) ?? a)

  const withdraw = async (a: ApplicationView) => {
    if (!window.confirm("Withdraw this application?")) return
    try {
      const next = await api.applications.withdraw(a.id)
      setChanged((prev) => new Map(prev).set(a.id, next))
    } catch (e) {
      if (!isReportedGlobally(e)) toast(errorMessage(e))
    }
  }

  return (
    <section className="mh-card" aria-labelledby="mh-apps">
      <Head id="mh-apps" title="Your applications" href="/dashboard/member/applications" label="See all" />
      <div className="mh-flow" aria-label="How an application moves">
        {FLOW.map((step, i) => (
          <React.Fragment key={step}>
            {i > 0 && <Icon name="arrow" size={14} aria-hidden="true" />}
            <span className="mh-step">{step}</span>
          </React.Fragment>
        ))}
      </div>
      <Feed
        state={list}
        count={items.length}
        empty="You have not applied to anything yet."
        action={{ href: "/explore", label: "Explore opportunities" }}
      >
        {items.map((a) => {
          const href = targetHref(a)
          const gone = a.status === "withdrawn"
          return (
            <div className="mh-feed" key={a.id} role={changed.has(a.id) ? "status" : undefined}>
              <Mark text={initials(a.orgName)} tone={toneFor(a.orgName)} size="sm" />
              <div className="mh-text">
                <b>{targetTitle(a)}</b>
                <span>
                  {gone
                    ? `You withdrew this application. ${a.orgName} no longer sees it as active.`
                    : `${a.orgName} · ${KIND_LABEL[a.kind]}`}
                </span>
              </div>
              <Badge variant={APP_TONE[a.status]}>{statusLabel(a.status, a.kind)}</Badge>
              {a.status === "in_conversation" ? (
                <Link
                  href={`/dashboard/member/messages?app=${a.id}`}
                  className={buttonVariants({ size: "sm", variant: "light" })}
                >
                  Open chat
                </Link>
              ) : a.status === "applied" ? (
                <Button size="sm" variant="ghost" onClick={() => withdraw(a)}>
                  Withdraw
                </Button>
              ) : (
                href && (
                  <Link href={href} className={buttonVariants({ size: "sm", variant: "ghost" })}>
                    View
                  </Link>
                )
              )}
            </div>
          )
        })}
      </Feed>
    </section>
  )
}

function Crew() {
  const list = useApi(() => api.applications.mine({ kind: "staff" }), [])
  const items = (list.data?.items ?? []).slice(0, 3)

  return (
    <section className="mh-card" aria-labelledby="mh-crew">
      <Head id="mh-crew" title="Event work" href="/dashboard/member/crew" label="See all" />
      <Feed
        state={list}
        count={items.length}
        empty="No event work yet."
        action={{ href: "/events?tab=staff", label: "Find paid roles" }}
      >
        {items.map((a) => (
          <div className="mh-feed" key={a.id}>
            <span className="mh-tile" aria-hidden="true">
              <Icon name="userplus" size={16} />
            </span>
            <div className="mh-text">
              <b>{a.target.roleName ?? a.target.title}</b>
              <span>
                {a.target.title} · {a.orgName}
              </span>
            </div>
            <Badge variant={APP_TONE[a.status]}>{statusLabel(a.status, a.kind)}</Badge>
          </div>
        ))}
      </Feed>
    </section>
  )
}

function Jobs({ category, ready }: { category: string; ready: boolean }) {
  const { isApplied } = useEngagement()
  const list = useApi(async () => {
    if (!ready) return []
    if (category) {
      const matched = await api.listings.list({ category })
      if (matched.items.length) return matched.items.slice(0, 3)
    }
    return (await api.listings.list({})).items.slice(0, 3)
  }, [category, ready])
  const items = list.data ?? []

  return (
    <section className="mh-jobs" aria-labelledby="mh-jobs">
      <div className="mh-jobs-head">
        <h2 id="mh-jobs">Jobs for you</h2>
        <Link href="/dashboard/member/jobs" className={buttonVariants({ size: "sm", variant: "light" })}>
          Browse all
        </Link>
      </div>
      {list.error ? (
        <ListError message={list.error} onRetry={list.reload} />
      ) : list.loading || !ready ? (
        <div className="mh-grid" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="mh-skel-card" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyPlaceholder className="mh-card empty-sm">
          <EmptyPlaceholder.Icon name="briefcase" />
          <EmptyPlaceholder.Description>No open listings right now.</EmptyPlaceholder.Description>
          <Link href="/explore" className={buttonVariants({ size: "sm", variant: "light" })}>
            Explore
          </Link>
        </EmptyPlaceholder>
      ) : (
        <div className="mh-grid">
          {items.map((l) => {
            const o = toOpportunity(l)
            const href = `/opportunities/${l.id}`
            return (
              <JobCard
                key={l.id}
                orgName={l.org.name}
                orgHref={`/companies/${l.org.slug}`}
                verified={l.org.trust === "verified"}
                postedAt={l.createdAt}
                title={l.title}
                href={href}
                meta={[o.type, o.mode, o.exp].filter(Boolean)}
                actions={
                  <>
                    <Link href={href} className={buttonVariants({ size: "sm", variant: isApplied(l.id) ? "light" : "default" })}>
                      {isApplied(l.id) ? "Applied" : o.status === "Closed" ? "View (closed)" : "Apply"}
                    </Link>
                    <SaveButton type="listing" id={l.id} label={l.title} variant="light" size="sm" />
                  </>
                }
              />
            )
          })}
        </div>
      )}
    </section>
  )
}

export function MemberHome({ user }: MemberHomeProps) {
  const profile = useApi(() => api.profiles.mine(), [])
  const overview = useApi(() => api.engagement.overview(), [])
  const category = profile.data?.category ?? ""
  const c = overview.data?.counts

  return (
    <div className="mh">
      <Hero user={user} category={category} />
      <section className="mh-card mh-stats" aria-label="Your numbers">
        {overview.error ? (
          <div className="mh-pad">
            <ListError message={overview.error} onRetry={overview.reload} />
          </div>
        ) : !c ? (
          <Skeleton className="mh-skel" aria-hidden="true" />
        ) : (
          <StatStrip
            inline
            items={[
              { value: String(c.sent ?? 0), label: "Applications sent" },
              { value: String(c.shortlisted ?? 0), label: "Shortlisted or in conversation" },
              { value: String(c.crew ?? 0), label: "Event work applications" },
              { value: String(c.saved ?? 0), label: "Saved" },
            ]}
          />
        )}
      </section>
      <div className="mh-cols">
        <Applications />
        <div className="mh-side">
          <Crew />
        </div>
      </div>
      <Jobs category={category} ready={!profile.loading} />
    </div>
  )
}
