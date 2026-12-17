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

export default function Page() {
  return (
    <>
      <Hero
        title="Find freelancers"
        description="Scan skills, portfolios and availability, then open a full profile or invite someone to your project."
        actions={
          <Suspense>
            <HeroSearch placeholder="Search by name, skill or service" />
          </Suspense>
        }
      />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          <Suspense>
            <FreelancerList />
          </Suspense>
        </div>
      </main>
    </>
  )
}
