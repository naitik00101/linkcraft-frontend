import type { Freelancer, TrustState } from "@/types"
import { availabilityKey } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Icons } from "@/components/icons"

const TRUST_VARIANT = {
  Verified: "success",
  "Pending review": "warning",
  Unverified: "secondary",
} as const

/** Verified only after review. Everyone else is labeled. */
export function TrustBadge({ state }: { state: TrustState }) {
  return <Badge variant={TRUST_VARIANT[state]}>{state}</Badge>
}

export function AvailabilityLabel({ label }: { label: string }) {
  const key = availabilityKey(label)
  return (
    <span
      className={"av" + (key === "soon" ? " l" : key === "limited" ? " n" : "")}
    >
      <i />
      {label}
    </span>
  )
}

export function RatingSummary({
  freelancer: f,
}: {
  freelancer: Pick<Freelancer, "rating" | "n">
}) {
  return f.n ? (
    <span className="rt2">
      <em>★</em>
      <b>{f.rating}</b> ({f.n} reviews)
    </span>
  ) : (
    <span className="rt2">No reviews yet</span>
  )
}
