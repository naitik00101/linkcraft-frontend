"use client"

/**
 * Freelancers page: filters + paged public freelancer list.
 */

import * as React from "react"

import { AVAILABILITY, CATEGORIES } from "@/config/taxonomy"
import { toFreelancer } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { useSearchTerm } from "@/hooks/use-list-search"
import { usePaged } from "@/hooks/use-paged"
import { Skeleton } from "@/components/ui/skeleton"
import { FreelancerCard } from "@/components/freelancer-card"
import { LocationSelect, NO_LOCATION } from "@/components/forms/location-select"
import { Icon, type IconName } from "@/components/icons"

import {
  CheckboxGroup,
  FilterGroup,
  FilterPanel,
  toggleValue,
  type Selection,
} from "./filter-panel"
import { ListError, LoadMore } from "./list-state"
import { NoResults } from "./no-results"

const CATEGORY_OPTIONS = CATEGORIES.map((value) => ({ value }))
const AVAILABILITY_OPTIONS = AVAILABILITY.map((value) => ({ value }))

/** Icon for each category tile in the handoff's "Find Top Freelancers" row. */
const CATEGORY_ICON: Record<(typeof CATEGORIES)[number], IconName> = {
  Design: "pen",
  Engineering: "code",
  Marketing: "megaphone",
  Product: "layers",
  Writing: "file",
  Data: "chart",
  Operations: "sliders",
}

export function FreelancerList() {
  const q = useSearchTerm()
  const [selection, setSelection] = React.useState<Selection>({})
  const [location, setLocation] = React.useState(NO_LOCATION)

  const query = { q, ...location, category: selection.cat, availability: selection.avail }
  const list = usePaged(
    (page, { signal }) => api.profiles.freelancers({ ...query, page }, signal),
    JSON.stringify(query)
  )
  const reset = () => {
    setSelection({})
    setLocation(NO_LOCATION)
  }

  return (
    <>
      {/* Quick category tiles: same "cat" filter as the sidebar checkboxes, so both stay in sync. */}
      <div className="cats" role="group" aria-label="Browse by category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="cat"
            aria-pressed={(selection.cat ?? []).includes(c)}
            onClick={() => setSelection({ ...selection, cat: toggleValue(selection.cat, c) })}
          >
            <span>
              <Icon name={CATEGORY_ICON[c]} size={20} />
            </span>
            {c}
          </button>
        ))}
      </div>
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
        <FilterGroup title="Availability">
          <CheckboxGroup
            name="avail"
            options={AVAILABILITY_OPTIONS}
            selection={selection}
            onSelectionChange={setSelection}
          />
        </FilterGroup>
        <FilterGroup title="Location">
          <LocationSelect
            idPrefix="fr-loc"
            variant="filter"
            value={location}
            onValueChange={setLocation}
          />
        </FilterGroup>
      </FilterPanel>

      <section aria-label="Freelancers">
        <div className="fres">
          <p className="cnt" aria-live="polite">
            <b>{list.total}</b> {list.total === 1 ? "freelancer" : "freelancers"}
            {q && (
              <>
                {" "}
                for “<b>{q}</b>”
              </>
            )}
          </p>
          <p className="hint">
            Verified means the profile passed review. Unverified profiles are
            labeled.
          </p>
        </div>

        {list.error && !list.loading ? (
          <ListError message={list.error} onRetry={list.reload} />
        ) : list.loading && (list.error || list.items.length === 0) ? (
          <div className="grid2 skl on" aria-hidden="true">
            <Skeleton />
            <Skeleton />
          </div>
        ) : list.items.length === 0 ? (
          <NoResults
            icon="users"
            title="No freelancers match"
            description="Try a different skill or clear the filters."
            onReset={reset}
          />
        ) : (
          <>
            <div className="pp-grid">
              {list.items.map((p) => (
                <FreelancerCard key={p.id} freelancer={toFreelancer(p)} />
              ))}
            </div>
            {list.hasMore && (
              <LoadMore loading={list.loading} onClick={list.loadMore} />
            )}
          </>
        )}
      </section>
    </div>
    </>
  )
}
