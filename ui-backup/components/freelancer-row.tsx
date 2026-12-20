import Link from "next/link"

import type { Freelancer } from "@/types"
import { initials } from "@/lib/utils"
import { SaveButton } from "@/components/save-button"
import { Icons } from "@/components/icons"
import { AvailabilityLabel, TrustBadge } from "@/components/talent-card"

/**
 * Slim list row for freelancers: profile on the left, rate and actions on the
 * right.
 */
export function FreelancerRow({
  freelancer: f,
  index = 0,
}: {
  freelancer: Freelancer
  index?: number
}) {
  const href = `/freelancers/${f.slug}`
  const first = f.name.split(" ")[0]

  return (
    <article className="frow">
      <div className="fr-main">
        <Link
          href={href}
          className={"pt c" + (index % 5)}
          aria-hidden="true"
          tabIndex={-1}
        >
          {initials(f.name)}
        </Link>

        <div className="fr-body">
          <div className="fr-name">
            <h3>
              <Link href={href}>{f.name}</Link>
            </h3>
            <TrustBadge state={f.v} />
          </div>
          <p className="fr-head">{f.head}</p>
          <div className="fr-meta">
            <AvailabilityLabel label={f.avail} />
            <span>
              <Icons.pin size={13} />
              {f.city}
            </span>
            <span>
              <Icons.briefcase size={13} />
              {f.yrs} yrs experience
            </span>
            <span>
              {f.n ? (
                <>
                  <em>★</em>
                  <b>{f.rating}</b>&nbsp;({f.n})
                </>
              ) : (
                "No reviews yet"
              )}
            </span>
          </div>
        </div>

        <div className="fr-side">
          <div className="fr-rate">
            <small>Starting at</small>
            <b>{f.rate.replace(/^From\s*/, "")}</b>
          </div>
          <div className="fr-acts">
            <SaveButton
              type="freelancer"
              id={f.id}
              label={first}
              variant="light"
              size="sm"
              className="fr-save"
            />
            <Link href={href} className="btn fr-view">
              View profile
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
