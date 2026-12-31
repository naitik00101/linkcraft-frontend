"use client"

/**
 * Events page: upcoming events hiring paid crew, paged from the API.
 */

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { EVENT_CATEGORIES } from "@/config/taxonomy"
import { toEventItem } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { useSearchTerm } from "@/hooks/use-list-search"
import { usePaged } from "@/hooks/use-paged"
import { Skeleton } from "@/components/ui/skeleton"
import { PillTabs } from "@/components/ui/tabs"
import { EventCard, type EventTab } from "@/components/event-card"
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

type Tab = Extract<EventTab, "upcoming" | "staff">
const TAB_OPTIONS: { value: Tab; label: string }[] = [
  { value: "upcoming", label: "Upcoming and open" },
  { value: "staff", label: "Open roles" },
]
const BLURB: Record<Tab, string> = {
  upcoming:
    "Upcoming events that need paid crew. Open an event to see its roles, pay and schedule.",
  staff:
    "Events with paid roles to fill. Each role shows how many people are needed, the pay and the apply-by date.",
}
const CATEGORY_OPTIONS = EVENT_CATEGORIES.map((value) => ({ value }))

export function EventList() {
  const params = useSearchParams()
  const q = useSearchTerm()
  // The tab follows the URL, so a link to /events?tab=staff also works while this page is already open.
  const urlTab: Tab = params.get("tab") === "staff" ? "staff" : "upcoming"
  const [tab, setTab] = React.useState<Tab>(urlTab)
  React.useEffect(() => setTab(urlTab), [urlTab])
  const [selection, setSelection] = React.useState<Selection>({})
  const [location, setLocation] = React.useState(NO_LOCATION)

  const reset = () => {
    setSelection({})
    setLocation(NO_LOCATION)
    setTab("upcoming")
  }

  const query = {
    q,
    ...location,
    category: selection.cat,
    mode: selection.mode?.map((m) => m.toLowerCase()),
    staff: tab === "staff" ? "true" : undefined,
  }
  const events = usePaged(
    (page) => api.events.list({ ...query, page }),
    JSON.stringify(query)
  )

  return (
    <>
      <PillTabs
        aria-label="Event view"
        value={tab}
        options={TAB_OPTIONS}
        onValueChange={setTab}
      />
      <p className="mut" style={{ marginTop: 14, fontSize: 15, maxWidth: 640 }}>
        {BLURB[tab]}
      </p>
      <div className="xl">
        <FilterPanel onReset={reset}>
          <FilterGroup title="Category">
            <CheckboxGroup
              name="cat"
              options={CATEGORY_OPTIONS}
              selection={selection}
              onSelectionChange={setSelection}
            />
          </FilterGroup>
          <FilterGroup title="Format">
            <CheckboxGroup
              name="mode"
              options={[{ value: "On-site" }, { value: "Remote" }]}
              selection={selection}
              onSelectionChange={setSelection}
            />
          </FilterGroup>
          <FilterGroup title="Location">
            <LocationSelect
              idPrefix="ev-loc"
              variant="filter"
              value={location}
              onValueChange={setLocation}
            />
          </FilterGroup>
        </FilterPanel>
        <section>
          <ResultsBar
            count={events.total}
            busy={events.loading && events.items.length === 0}
          />
          {events.error && !events.loading ? (
            <ListError message={events.error} onRetry={events.reload} />
          ) : events.loading && (events.error || events.items.length === 0) ? (
            <div className="grid2 evgrid skl on" aria-hidden="true">
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </div>
          ) : events.items.length === 0 ? (
            <NoResults
              icon="calendar"
              title="No events found"
              description="Try another city or clear the filters."
              onReset={reset}
            />
          ) : (
            <>
              <div className="pp-grid">
                {events.items.map((e, i) => (
                  <EventCard key={e.id} event={toEventItem(e)} index={i} tab={tab} />
                ))}
              </div>
              {events.hasMore && (
                <LoadMore loading={events.loading} onClick={events.loadMore} />
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
