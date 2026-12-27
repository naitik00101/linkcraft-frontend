import type { TrustState } from "@/types"
import { availabilityKey } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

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
