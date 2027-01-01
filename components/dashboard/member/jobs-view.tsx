"use client"

import * as React from "react"
import Link from "next/link"
import { LISTING_TYPES, WORK_MODES, type ListingView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { listingOpen, toOpportunity } from "@/lib/adapters"
import { usePaged } from "@/hooks/use-paged"
import { useApi } from "@/hooks/use-api"
import { JobCard, Switch } from "@/components/kit"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import { SaveButton } from "@/components/save-button"
import { useEngagement } from "@/components/engagement-provider"
import { ListError, LoadMore } from "@/components/listings/list-state"
import { NoResults } from "@/components/listings/no-results"

const label = (value: string) => value[0].toUpperCase() + value.slice(1)

const jobMeta = (l: ListingView): string[] => {
  const o = toOpportunity(l)
  return [o.type, o.mode, `${o.exp} level`, l.pay].filter(Boolean)
}

export function JobsView() {
  const { isApplied } = useEngagement()
  const [type, setType] = React.useState("")
  const [mode, setMode] = React.useState("")
  const [draft, setDraft] = React.useState("")
  const [q, setQ] = React.useState("")
  const [matchChoice, setMatchChoice] = React.useState(true)
  const prefs = useApi(() => api.profiles.mine(), [])
  const jobRoles = prefs.data?.jobRoles ?? []
  const match = matchChoice && jobRoles.length > 0
  const roles = match ? jobRoles : []
  const modes = mode ? [mode] : match ? (prefs.data?.workModes ?? []) : []
  const filtered = Boolean(type || mode || q || match)
  const jobs = usePaged(
    (page, { signal }) => api.listings.list({ q: q || undefined, type: type || undefined, mode: modes, roles, page }, signal),
    JSON.stringify({ type, modes, q, roles }),
    !prefs.loading
  )

  const reset = () => {
    setMatchChoice(false)
    setType("")
    setMode("")
    setDraft("")
    setQ("")
  }

  const search = (event: React.FormEvent) => {
    event.preventDefault()
    setQ(draft.trim())
  }

  return (
    <section className="mv-stack" aria-label="Jobs for you">
      <form className="mv-filters" onSubmit={search} role="search">
        <Input
          className="mv-grow"
          type="search"
          autoComplete="off"
          aria-label="Search jobs"
          placeholder="Search by title or skill"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {LISTING_TYPES.map((t) => (
            <option key={t} value={t}>
              {label(t)}
            </option>
          ))}
        </Select>
        <Select aria-label="Work mode" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">Any mode</option>
          {WORK_MODES.map((m) => (
            <option key={m} value={m}>
              {label(m)}
            </option>
          ))}
        </Select>
        <button type="submit" className={buttonVariants({ variant: "light" })}>
          Search
        </button>
      </form>

      {jobRoles.length > 0 ? (
        <div className="mv-match">
          <Switch label="Match my job preferences" checked={matchChoice} onChange={setMatchChoice} />
          <strong>Match my job preferences</strong>
          <span className="mut">
            {jobRoles.join(", ")} ·{" "}
            <Link className="lnk" href="/dashboard/member/settings?tab=profile">
              Edit
            </Link>
          </span>
        </div>
      ) : (
        !prefs.loading && (
          <p className="mut mv-match">
            <Link className="lnk" href="/dashboard/member/settings?tab=profile">
              Add the job roles you want
            </Link>{" "}
            to see jobs matched to you.
          </p>
        )
      )}

      {jobs.error && <ListError message={jobs.error} onRetry={jobs.reload} />}

      {jobs.loading && jobs.items.length === 0 ? (
        <div className="mv-grid" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="mv-skel" />
          ))}
        </div>
      ) : jobs.items.length === 0 && !jobs.error ? (
        filtered ? (
          <NoResults
            icon="search"
            title="No jobs match"
            description={match ? "Nothing open matches your job preferences yet. Turn matching off to see every job." : "Try another type, mode or search."}
            onReset={reset}
          />
        ) : (
          <EmptyPlaceholder>
            <EmptyPlaceholder.Icon name="briefcase" />
            <EmptyPlaceholder.Title>No open jobs yet</EmptyPlaceholder.Title>
            <EmptyPlaceholder.Description>New jobs, projects and collaborations show up here.</EmptyPlaceholder.Description>
          </EmptyPlaceholder>
        )
      ) : (
        <div className="mv-grid">
          {jobs.items.map((l) => (
            <JobCard
              key={l.id}
              orgName={l.org.name}
              orgHref={`/companies/${l.org.slug}`}
              verified={l.org.trust === "verified"}
              postedAt={l.createdAt}
              title={l.title}
              href={`/opportunities/${l.id}`}
              meta={jobMeta(l)}
              skills={l.category ? [l.category] : undefined}
              actions={
                <>
                  <Link href={`/opportunities/${l.id}`} className={buttonVariants({ size: "sm", variant: isApplied(l.id) ? "light" : "default" })}>
                    {!listingOpen(l) ? "View (closed)" : isApplied(l.id) ? "Applied" : "Apply"}
                  </Link>
                  <SaveButton type="listing" id={l.id} label={l.title} variant="light" size="sm" />
                </>
              }
            />
          ))}
        </div>
      )}

      {jobs.hasMore && <LoadMore loading={jobs.loading} onClick={jobs.loadMore} />}
    </section>
  )
}
