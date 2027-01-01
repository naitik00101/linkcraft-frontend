"use client"

import * as React from "react"
import Link from "next/link"
import { WORK_MODES, type ListingType, type WorkMode } from "@linkcraft/contracts"

import { CATEGORIES } from "@/config/taxonomy"
import { listingOpen } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { shortPlace } from "@/lib/utils"
import { usePaged } from "@/hooks/use-paged"
import { JobCard } from "@/components/kit"
import { buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { PillTabs } from "@/components/ui/tabs"
import { ListError, LoadMore } from "@/components/listings/list-state"
import { NoResults } from "@/components/listings/no-results"
import { useEngagement } from "@/components/engagement-provider"

type Tab = "both" | "project" | "collaboration"
const TABS: { value: Tab; label: string }[] = [
  { value: "both", label: "All" },
  { value: "project", label: "Projects" },
  { value: "collaboration", label: "Collaborations" },
]
const TYPES: Record<Tab, ListingType[]> = {
  both: ["project", "collaboration"],
  project: ["project"],
  collaboration: ["collaboration"],
}
const TYPE_LABEL: Record<ListingType, string> = {
  job: "Job",
  project: "Project",
  collaboration: "Collaboration",
}
const MODE_LABEL: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  "on-site": "On-site",
}

export function FindProjects() {
  const { isApplied } = useEngagement()
  const [tab, setTab] = React.useState<Tab>("both")
  const [q, setQ] = React.useState("")
  const [mode, setMode] = React.useState<WorkMode | "">("")
  const [category, setCategory] = React.useState("")
  const [search, setSearch] = React.useState("")

  React.useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 300)
    return () => clearTimeout(t)
  }, [q])

  const key = JSON.stringify({ tab, search, mode, category })
  const list = usePaged(
    (page) =>
      api.listings.list({
        type: TYPES[tab],
        q: search || undefined,
        mode: mode ? [mode] : undefined,
        category: category ? [category] : undefined,
        page,
      }),
    key
  )

  const reset = () => {
    setTab("both")
    setQ("")
    setMode("")
    setCategory("")
  }

  return (
    <div className="fv-list">
      <PillTabs aria-label="Listing type" value={tab} options={TABS} onValueChange={setTab} />
      <div className="fv-filters">
        <FormField id="fv-q" label="Search">
          <Input
            id="fv-q"
            type="search"
            autoComplete="off"
            value={q}
            placeholder="Skill, title or company"
            onChange={(e) => setQ(e.target.value)}
          />
        </FormField>
        <FormField id="fv-mode" label="Work mode">
          <Select id="fv-mode" value={mode} onChange={(e) => setMode(e.target.value as WorkMode | "")}>
            <option value="">Any</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {MODE_LABEL[m]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="fv-cat" label="Category">
          <Select id="fv-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Any</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      {list.error && <ListError message={list.error} onRetry={list.reload} />}
      {!list.error && list.loading && list.items.length === 0 && (
        <div className="fv-list" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="fv-skel" />
          ))}
        </div>
      )}
      {!list.error && !list.loading && list.items.length === 0 && (
        <NoResults
          icon="search"
          title="No open projects match"
          description="Try fewer filters or a different search."
          onReset={reset}
        />
      )}
      {!list.error && list.items.length > 0 && (
        <>
          <p className="fv-count">{list.total} open</p>
          {list.items.map((l) => (
            <JobCard
              key={l.id}
              orgName={l.org.name}
              orgHref={`/companies/${l.org.slug}`}
              verified={l.org.trust === "verified"}
              postedAt={l.createdAt}
              title={l.title}
              href={`/opportunities/${l.id}`}
              meta={[TYPE_LABEL[l.type], MODE_LABEL[l.mode], shortPlace(l), l.category, l.pay].filter(Boolean)}
              actions={
                <Link href={`/opportunities/${l.id}`} className={buttonVariants({ size: "sm", variant: isApplied(l.id) ? "light" : "default" })}>
                  {!listingOpen(l) ? "View (closed)" : isApplied(l.id) ? "Proposal sent" : "Send proposal"}
                </Link>
              }
            />
          ))}
          {list.hasMore && <LoadMore loading={list.loading} onClick={list.loadMore} />}
        </>
      )}
    </div>
  )
}
