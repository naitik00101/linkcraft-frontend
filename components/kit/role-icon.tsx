import type { UserRole } from "@linkcraft/contracts"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/icons"

import type { Tone } from "./tone"

const ROLES: Record<UserRole, { label: string; tone: Tone; icon: IconName }> = {
  member: { label: "Member", tone: "blue", icon: "user" },
  freelancer: { label: "Freelancer", tone: "purple", icon: "pen" },
  company: { label: "Company", tone: "green", icon: "building" },
  organizer: { label: "Organizer", tone: "orange", icon: "ticket" },
  admin: { label: "Admin", tone: "navy", icon: "shield" },
}

export const roleLabel = (role: UserRole): string => ROLES[role].label
export const roleTone = (role: UserRole): Tone => ROLES[role].tone
export const roleIcon = (role: UserRole): IconName => ROLES[role].icon

export interface RoleIconProps {
  role: UserRole
  size?: "sm" | "md"
}

export function RoleIcon({ role, size = "md" }: RoleIconProps) {
  return (
    <span
      className={cn(
        "k-tile",
        `k-soft-${ROLES[role].tone}`,
        size === "sm" && "k-tile-sm"
      )}
      aria-hidden="true"
    >
      <Icon name={ROLES[role].icon} size={size === "sm" ? 16 : 18} />
    </span>
  )
}
