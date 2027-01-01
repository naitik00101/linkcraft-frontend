"use client"

/**
 * App-wide set of what the signed-in user already applied to or saved, loaded once from /me/keys.
 * Lets every card show Applied/Saved without a request per card.
 */

import * as React from "react"
import type { SaveTarget } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth/auth-provider"

interface EngagementValue {
  hasPhone: boolean | null
  markPhone: () => void
  isApplied: (key: string) => boolean
  isSaved: (type: SaveTarget, id: string) => boolean
  markApplied: (key: string) => void
  toggleSave: (type: SaveTarget, id: string) => Promise<void>
}

const EngagementContext = React.createContext<EngagementValue>({
  hasPhone: null,
  markPhone: () => {},
  isApplied: () => false,
  isSaved: () => false,
  markApplied: () => {},
  toggleSave: async () => {},
})
export const useEngagement = () => React.useContext(EngagementContext)

/** Keeps the signed-in user's applied and saved keys so every card can show its state. */
export function EngagementProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth()
  const [applied, setApplied] = React.useState<Set<string>>(new Set())
  const [saved, setSaved] = React.useState<Set<string>>(new Set())
  const [hasPhone, setHasPhone] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    if (status !== "authenticated") {
      setApplied(new Set())
      setSaved(new Set())
      setHasPhone(null)
      return
    }
    api.engagement
      .keys()
      .then((keys) => {
        setApplied(new Set(keys.applied))
        setSaved(new Set(keys.saved))
        setHasPhone(keys.hasPhone)
      })
      .catch(() => setHasPhone(false))
  }, [status])

  const value = React.useMemo<EngagementValue>(
    () => ({
      hasPhone,
      markPhone: () => setHasPhone(true),
      isApplied: (key) => applied.has(key),
      isSaved: (type, id) => saved.has(`${type}:${id}`),
      markApplied: (key) => setApplied((prev) => new Set(prev).add(key)),
      toggleSave: async (type, id) => {
        const key = `${type}:${id}`
        // Optimistic update: flip the heart at once, roll back below if the server refuses.
        const was = saved.has(key)
        setSaved((prev) => {
          const next = new Set(prev)
          if (was) next.delete(key)
          else next.add(key)
          return next
        })
        try {
          if (was) await api.engagement.unsave({ targetType: type, targetId: id })
          else await api.engagement.save({ targetType: type, targetId: id })
        } catch (error) {
          // console.debug("[engagement] save failed, rolling back", key, error)
          setSaved((prev) => {
            const next = new Set(prev)
            if (was) next.add(key)
            else next.delete(key)
            return next
          })
          if (!isReportedGlobally(error)) toast(errorMessage(error))
        }
      },
    }),
    [applied, saved, hasPhone]
  )

  return (
    <EngagementContext.Provider value={value}>
      {children}
    </EngagementContext.Provider>
  )
}
