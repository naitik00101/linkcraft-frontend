import { useId } from "react"
import Link from "next/link"
import type { ListingView, ProfileView } from "@linkcraft/contracts"

import { availabilityKey } from "@/lib/utils"
import { PersonCard } from "@/components/kit"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

export interface TalentCardProps {
  listing: ListingView | null
  freelancers: ProfileView[]
}

export function TalentCard({ listing, freelancers }: TalentCardProps) {
  const titleId = useId()
  return (
    <section className="ch-card" aria-labelledby={titleId}>
      <div className="ch-head">
        <h2 className="ch-title" id={titleId}>
          {listing ? `Freelancers for ${listing.title}` : "Freelancers"}
        </h2>
        <Link className="ch-link" href="/dashboard/company/talent">
          Find talent
        </Link>
      </div>
      {!listing ? (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="users" />
          <EmptyPlaceholder.Description>Post an opportunity to see freelancers who match it.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      ) : freelancers.length ? (
        <div className="ch-grid">
          {freelancers.map((p) => (
            <PersonCard
              key={p.id}
              name={p.name}
              headline={p.headline}
              skills={p.skills}
              href={`/freelancers/${p.slug}`}
              available={!!p.availability && availabilityKey(p.availability) === "now"}
              work={p.projects.map((w) => ({ title: w.title, image: w.image || undefined }))}
              actions={
                <Link
                  className="btn l sm"
                  href={`/dashboard/company/talent?invite=${encodeURIComponent(p.slug)}&listing=${listing.id}`}
                >
                  Invite
                </Link>
              }
            >
              {p.availability && <span className="ch-avail">{p.availability}</span>}
            </PersonCard>
          ))}
        </div>
      ) : (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="users" />
          <EmptyPlaceholder.Description>No public freelancers match {listing.title} yet.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      )}
    </section>
  )
}
