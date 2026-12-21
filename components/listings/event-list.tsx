"use client"

/**
 * Events page: upcoming events and staff-needed events, paged from the API.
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
import { LocationSelect } from "@/components/forms/location-select"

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
  { value: "staff", label: "Staff required" },
]
const BLURB: Record<Tab, string> = {
  upcoming:
    "Events open for registration. Select an event to see the schedule, venue and organizer.",
  staff:
    "Organizers hiring volunteers and event staff. Each role shows headcount, pay or benefits and the application deadline.",
}
const CATEGORY_OPTIONS = EVENT_CATEGORIES.map((value) => ({ value }))

export function EventList() {
  const params = useSearchParams()
  const q = useSearchTerm()
  const [tab, setTab] = React.useState<Tab>(
    params.get("tab") === "staff" ? "staff" : "upcoming"
  )
  const [selection, setSelection] = React.useState<Selection>({})
  const [city, setCity] = React.useState("")

  const reset = () => {
    setSelection({})
    setCity("")
    setTab("upcoming")
  }

  const query = {
    q,
    city,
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
              value={city}
              onValueChange={setCity}
            />
          </FilterGroup>
        </FilterPanel>
        <section>
          <ResultsBar
            count={events.total}
            busy={events.loading && events.items.length === 0}
          />
          {events.error ? (
            <ListError message={events.error} onRetry={events.reload} />
          ) : events.loading && events.items.length === 0 ? (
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
              {/* evgrid: photo cards in columns (handoff "Discover Events"). */}
              <div className="grid2 evgrid">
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
