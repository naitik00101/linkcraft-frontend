import Link from "next/link"

import type { Freelancer } from "@/types"
import { initials } from "@/lib/utils"
import { RatingSummary, TrustBadge } from "@/components/talent-card"

/** Compact profile card for grid layouts (homepage "Top freelancers"). */
export function FreelancerCard({
  freelancer: f,
  index = 0,
}: {
  freelancer: Freelancer
  index?: number
}) {
  const href = `/freelancers/${f.slug}`
  return (
    <article className="talc">
      <div className="top">
        <Link href={href} className={"pt c" + (index % 5)} aria-hidden="true" tabIndex={-1}>
          {initials(f.name)}
        </Link>
        <div>
          <h3>
            <Link href={href}>{f.name}</Link>
            <TrustBadge state={f.v} />
          </h3>
          <p className="hd">{f.head}</p>
        </div>
      </div>
      <RatingSummary freelancer={f} />
      <div className="chips">
        {f.skills.slice(0, 3).map((s) => (
          <span className="chip" key={s}>
            {s}
          </span>
        ))}
      </div>
    </article>
  )
}
