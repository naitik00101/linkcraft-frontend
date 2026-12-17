import { Suspense } from "react"
import type { Metadata } from "next"

import { Hero } from "@/components/hero"
import { HeroSearch } from "@/components/hero-search"
import { ExploreList } from "@/components/listings/explore-list"

export const metadata: Metadata = {
  title: "Explore opportunities",
  description:
    "Search jobs, freelance projects, events and collaboration posts. Filter by work mode, experience, category and location.",
}

export default function Page() {
  return (
    <>
      <Hero
        title="Explore opportunities"
        description="Jobs, freelance projects, events and collaborations in one searchable place."
        actions={
          <Suspense>
            <HeroSearch placeholder="Search by title, skill or company" />
          </Suspense>
        }
      />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          <Suspense>
            <ExploreList />
          </Suspense>
        </div>
      </main>
    </>
  )
}
