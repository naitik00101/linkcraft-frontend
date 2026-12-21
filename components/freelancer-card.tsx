import Link from "next/link"

import type { Freelancer } from "@/types"
import { initials } from "@/lib/utils"
import { Icons } from "@/components/icons"
import { RatingSummary } from "@/components/talent-card"

/**
 * Compact profile card for grid layouts (homepage "Top Freelancers").
 *
 * Follows the handoff talent card: avatar, name with a blue check only when the profile
 * really passed review (the handoff's trust rule: never imply verification), headline,
 * rating from completed work, and up to three skill chips.
 *
 * @param freelancer - adapter output (see lib/adapters.ts → toFreelancer).
 * @param index - position in the grid; picks one of five avatar gradients for variety.
 */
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
            {f.v === "Verified" && (
              <span className="verified" title="Verified profile">
                <Icons.verified size={17} />
                <span className="sr-only">Verified</span>
              </span>
            )}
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
