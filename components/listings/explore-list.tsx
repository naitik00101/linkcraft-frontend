"use client"

/**
 * Explore page: filters + listings and events from the API, search term from the header.
 */

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { CATEGORIES } from "@/config/taxonomy"
import { toEventItem, toOpportunity } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { useSearchTerm } from "@/hooks/use-list-search"
import { usePaged } from "@/hooks/use-paged"
import { Skeleton } from "@/components/ui/skeleton"
import { PillTabs } from "@/components/ui/tabs"
import { EventCard } from "@/components/event-card"
import { OpportunityCard } from "@/components/opportunity-card"
import { LocationSelect, NO_LOCATION } from "@/components/forms/location-select"

import {
  CheckboxGroup,
  FilterGroup,
  FilterPanel,
  ResultsBar,
  type Selection,
} from "./filter-panel"
import { ListError, LoadMore } from "./list-state"
import { NoResults } from "./no-results"

type Tab = "all" | "job" | "project" | "event" | "collab"
const TAB_OPTIONS: { value: Tab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "job", label: "Jobs" },
  { value: "project", label: "Projects" },
  { value: "event", label: "Events" },
  { value: "collab", label: "Collaborations" },
]
const toTab = (value: string | null): Tab =>
  TAB_OPTIONS.find((o) => o.value === value)?.value ?? "all"

const LISTING_TYPE = {
  job: "job",
  project: "project",
  collab: "collaboration",
} as const

const opts = (values: readonly string[]) => values.map((value) => ({ value }))
const lower = (values?: string[]) => values?.map((v) => v.toLowerCase())

export function ExploreList() {
  const params = useSearchParams()
  const q = useSearchTerm()
  // Links like /explore?tab=project can be followed while this page is already open, so the tab follows the URL.
  const urlTab = toTab(params.get("tab"))
  const [tab, setTab] = React.useState<Tab>(urlTab)
  React.useEffect(() => setTab(urlTab), [urlTab])
  const [selection, setSelection] = React.useState<Selection>({})
  const [location, setLocation] = React.useState(NO_LOCATION)

  const reset = () => {
    setSelection({})
    setLocation(NO_LOCATION)
    setTab("all")
  }

  const showListings = tab !== "event"
  // Events are either remote or on-site: "Hybrid" is not a value the events API accepts.
  const modes = lower(selection.mode)
  const eventModes = modes?.filter((m) => m !== "hybrid")
  const onlyHybrid = Boolean(modes?.length) && eventModes?.length === 0
  const showEvents =
    (tab === "all" || tab === "event") && !selection.exp?.length && !onlyHybrid
  const query = {
    q,
    ...location,
    category: selection.cat,
  }
  const key = JSON.stringify({ tab, query, modes, exp: selection.exp })

  const listings = usePaged(
    (page, { signal }) =>
      api.listings.list({
        ...query,
        mode: modes,
        level: lower(selection.exp),
        type: tab === "all" ? undefined : LISTING_TYPE[tab as keyof typeof LISTING_TYPE],
        page,
      }, signal),
    key,
    showListings
  )
  const events = usePaged(
    (page, { signal }) => api.events.list({ ...query, mode: eventModes, page }, signal),
    key,
    showEvents
  )

  const total = listings.total + events.total
  const loading = listings.loading || events.loading
  const error = listings.error ?? events.error
  const hasMore = listings.hasMore || events.hasMore

  return (
    <>
      <PillTabs
        aria-label="Category"
        value={tab}
        options={TAB_OPTIONS}
        onValueChange={setTab}
      />
      <div className="xl">
        <FilterPanel onReset={reset}>
          <FilterGroup title="Work mode">
            <CheckboxGroup
              name="mode"
              options={opts(["Remote", "Hybrid", "On-site"])}
              selection={selection}
              onSelectionChange={setSelection}
            />
          </FilterGroup>
          <FilterGroup title="Experience">
            <CheckboxGroup
              name="exp"
              options={opts(["Entry", "Mid", "Senior"])}
              selection={selection}
              onSelectionChange={setSelection}
            />
          </FilterGroup>
          <FilterGroup title="Category">
            <CheckboxGroup
              name="cat"
              options={opts(CATEGORIES)}
              selection={selection}
              onSelectionChange={setSelection}
            />
          </FilterGroup>
          <FilterGroup title="Location">
            <LocationSelect
              idPrefix="ex-loc"
              variant="filter"
              value={location}
              onValueChange={setLocation}
            />
          </FilterGroup>
        </FilterPanel>

        <section>
          <ResultsBar
            count={total}
            busy={Boolean(error) || (loading && total === 0)}
            hint="Browsing is open. You sign in only when you apply or save."
          />
          {error && !loading && (
            <ListError
              message={error}
              onRetry={() => {
                listings.reload()
                events.reload()
              }}
            />
          )}
          {loading && (Boolean(error) || total === 0) && (
            <div className="grid2 skl on" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} />
              ))}
            </div>
          )}
          {!error && !loading && total === 0 && (
            <NoResults
              icon="search"
              title="No matches"
              description="Try fewer filters, a different spelling, or search by skill, company or title."
              onReset={reset}
            />
          )}
          {!error && total > 0 && (
            <>
              <div className="pp-grid">
                {listings.items.map((l) => (
                  <OpportunityCard key={l.id} opportunity={toOpportunity(l)} />
                ))}
                {events.items.map((e, i) => (
                  <EventCard key={e.id} event={toEventItem(e)} index={i} />
                ))}
              </div>
              {hasMore && (
                <LoadMore
                  loading={loading}
                  onClick={() => {
                    if (listings.hasMore) listings.loadMore()
                    if (events.hasMore) events.loadMore()
                  }}
                />
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
