import type { Freelancer } from "@/types"
import { availabilityKey } from "@/lib/utils"
import { PersonCard } from "@/components/kit"
import { SaveButton } from "@/components/save-button"
import { AvailabilityLabel } from "@/components/talent-card"

export function FreelancerCard({
  freelancer: f,
}: {
  freelancer: Freelancer
  index?: number
}) {
  return (
    <PersonCard
      name={f.name}
      headline={f.head}
      meta={[f.city, f.v]}
      skills={f.skills}
      work={f.projects}
      href={`/freelancers/${f.slug}`}
      available={availabilityKey(f.avail) === "now"}
      badge={<AvailabilityLabel label={f.avail} />}
      actions={
        <SaveButton
          type="freelancer"
          id={f.id}
          label={f.name}
          variant="light"
          size="sm"
        />
      }
    />
  )
}
