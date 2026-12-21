/**
 * /events page: search and filter upcoming events, plus a call-to-action for organizers.
 *
 * Server component shell (hero, organizer band, metadata). EventList is a client
 * component because search and filters live in the URL and update as the user types.
 * Flow: HeroSearch writes ?q= → EventList reads ?q= + filters
 *       → usePaged(api.events.list) → event cards with "Load more"
 */

import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { buildMetadata } from "@/lib/seo"
import { buttonVariants } from "@/components/ui/button"
import { Hero } from "@/components/hero"
import { HeroSearch } from "@/components/hero-search"
import { EventList } from "@/components/listings/event-list"

export const metadata: Metadata = buildMetadata({
  title: "Discover events",
  description:
    "Find startup events by city and category. Register to attend, apply for staffing roles, or see who is looking for speakers and partners.",
  path: "/events",
})

/** Renders the hero with search, the events list and the "Running an event?" band. */
export default function Page() {
  return (
    <>
      <Hero
        title="Discover events"
        description="Meetups, workshops and conferences. Register to attend, or apply to help run them."
        actions={
          // Suspense is required because HeroSearch reads the URL with useSearchParams.
          <Suspense>
            <HeroSearch placeholder="Search events, cities or organizers" />
          </Suspense>
        }
      />
      <main className="pt">
        <div className="w">
          {/* EventList reads ?q= and filter params, so it also sits in Suspense. */}
          <Suspense>
            <EventList />
          </Suspense>
          {/* Organizer CTA: ?role=organizer pre-ticks the organizer role on the signup form. */}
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
