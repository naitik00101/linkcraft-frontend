"use client"

/**
 * Heart toggle for listings, events and freelancers (optimistic, see EngagementProvider).
 */

import type { SaveTarget } from "@linkcraft/contracts"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/auth-provider"
import { useEngagement } from "@/components/engagement-provider"
import { useGate } from "@/components/gate-provider"
import { Icons } from "@/components/icons"

interface SaveButtonProps {
  type: SaveTarget
  id: string
  label: string
  className?: string
  variant?: "light"
  size?: "sm" | "default" | "lg"
}

export function SaveButton({
  type,
  id,
  label,
  className,
  variant,
  size,
}: SaveButtonProps) {
  const { status } = useAuth()
  const { requireAuth } = useGate()
  const { isSaved, toggleSave } = useEngagement()
  const saved = isSaved(type, id)

  return (
    <Button
      className={className}
      variant={variant}
      size={size}
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      aria-pressed={saved}
      // Signed-out users get the login prompt instead of a failing API call.
      onClick={() =>
        status === "authenticated"
          ? void toggleSave(type, id)
          : requireAuth(`Log in to save ${label}`)
      }
    >
      <Icons.bookmark size={16} fill={saved ? "currentColor" : "none"} />
    </Button>
  )
}
