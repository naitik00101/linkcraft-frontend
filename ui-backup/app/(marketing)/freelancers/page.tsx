/**
 * /freelancers page: browse and search freelancer profiles.
 *
 * Server component shell (hero + metadata). FreelancerList is a client component
 * because the search term lives in the URL and the list pages in with "Load more".
 * Flow: HeroSearch writes ?q= → FreelancerList (useSearchTerm)
 *       → usePaged(api.profiles.freelancers) → freelancer rows
 */

import { Suspense } from "react"
import type { Metadata } from "next"

import { Hero } from "@/components/hero"
import { HeroSearch } from "@/components/hero-search"
import { FreelancerList } from "@/components/listings/freelancer-list"

export const metadata: Metadata = {
  title: "Find freelancers",
  description:
    "Browse freelancer profiles by skill, category and availability. See services, portfolios and reviews from completed projects.",
}

/** Renders the hero with the search box and the freelancer results list. */
export default function Page() {
  return (
    <>
      <Hero
        title="Find freelancers"
        description="Scan skills, portfolios and availability, then open a full profile or invite someone to your project."
        actions={
          // Suspense is required because HeroSearch reads the URL with useSearchParams.
          <Suspense>
            <HeroSearch placeholder="Search by name, skill or service" />
          </Suspense>
        }
      />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          {/* FreelancerList reads ?q= from the URL too, so it gets its own Suspense boundary. */}
          <Suspense>
            <FreelancerList />
          </Suspense>
        </div>
      </main>
    </>
  )
}
