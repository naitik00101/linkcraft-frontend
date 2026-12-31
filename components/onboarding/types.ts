import type { MyProfileView, OrgView } from "@linkcraft/contracts"

export interface StepProps {
  profile: MyProfileView | null
  org: OrgView | null
  onProfile: (profile: MyProfileView) => void
  onOrg: (org: OrgView) => void
  next: () => void
}
