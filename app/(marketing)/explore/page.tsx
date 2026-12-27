/**
 * /explore page: one searchable list of jobs, freelance projects, events and collaboration posts.
 *
 * Server component shell (hero + metadata). The list is a client component because
 * search and filters live in the URL and change while the user types.
 * Flow: HeroSearch writes ?q= → ExploreList reads ?q= and filters
 *       → usePaged(api.listings.list / api.events.list) → cards with "Load more"
 */

import { Suspense } from "react"
import type { Metadata } from "next"

import { buildMetadata } from "@/lib/seo"
import { Hero } from "@/components/hero"
import { HeroSearch } from "@/components/hero-search"
import { ExploreList } from "@/components/listings/explore-list"

export const metadata: Metadata = buildMetadata({
  title: "Explore opportunities",
  description:
    "Search jobs, freelance projects, events and collaboration posts. Filter by work mode, experience, category and location.",
  path: "/explore",
})

/** Renders the hero with the search box and the filterable results list. */
export default function Page() {
  return (
    <>
      <Hero
        title="Explore opportunities"
        description="Jobs, freelance projects, events and collaborations in one searchable place."
        actions={
          // Suspense is required because HeroSearch reads the URL with useSearchParams.
          <Suspense>
            <HeroSearch placeholder="Search by title, skill or company" />
          </Suspense>
        }
      />
      <main id="main" className="pt">
        <div className="w">
          {/* ExploreList also reads the URL (?q= and filters), so it needs its own Suspense. */}
          <Suspense>
            <ExploreList />
          </Suspense>
        </div>
      </main>
    </>
  )
}
