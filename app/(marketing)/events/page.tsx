import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Hero } from "@/components/hero"
import { HeroSearch } from "@/components/hero-search"
import { EventList } from "@/components/listings/event-list"

export const metadata: Metadata = {
  title: "Discover events",
  description:
    "Find startup events by city and category. Register to attend, apply for staffing roles, or see who is looking for speakers and partners.",
}

export default function Page() {
  return (
    <>
      <Hero
        title="Discover events"
        description="Meetups, workshops and conferences. Register to attend, or apply to help run them."
        actions={
          <Suspense>
            <HeroSearch placeholder="Search events, cities or organizers" />
          </Suspense>
        }
      />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1120 }}>
          <Suspense>
            <EventList />
          </Suspense>
          <div className="band" style={{ marginTop: 56 }}>
            <div>
              <h2>Running an event?</h2>
              <p>
                Create an organizer profile, publish your event, add staffing
                roles and manage registrations and participants in one place.
              </p>
            </div>
            <div className="acts">
              <Link
                className={buttonVariants({ size: "lg" })}
                href="/signup?role=organizer"
              >
                Create organizer profile
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
