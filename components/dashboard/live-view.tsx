"use client"

/**
 * Renders one dashboard page: finds the view definition in the registry, loads its data, then builds blocks for BlockRenderer.
 */

import * as React from "react"
import Link from "next/link"

import type { DashboardRole } from "@/types/dashboard"
import { liveViews } from "@/lib/dashboard-live"
import { useApi } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { useAuth } from "@/components/auth/auth-provider"
import { BlockRenderer } from "@/components/dashboard/block-renderer"

interface LiveViewProps {
  role: DashboardRole
  view: string
}

/** Loads the view's data from the API, then renders its blocks. */
function LiveViewContent({ role, view }: LiveViewProps) {
  const { user, status } = useAuth()
  const def = liveViews[role]?.[view]
  // Reload when the view, role or user changes; no loader or no user resolves to null (nothing to fetch).
  const { data, error, loading, ready, reload } = useApi(
    () => (def && user ? def.load() : Promise.resolve(null)),
    [role, view, user?.id]
  )

  // Only show the loader on first load; later reloads keep old data on screen to avoid flicker.
  if (status === "loading" || !ready || (loading && data === null)) {
    return <Loader />
  }
  if (!user || !def) return null

  // A user can open a role URL they don't hold; point them to where roles are added.
  if (!user.roles.includes(role)) {
    return (
      <div className="dnote warn">
        Your account does not have the {role} role.{" "}
        <Link href="/dashboard/member/settings">Add it from Settings</Link>.
      </div>
    )
  }

  if (error) {
    return (
      <div className="dnote warn" role="alert">
        {error} <Button size="sm" onClick={reload}>Try again</Button>
      </div>
    )
  }

  return (
    <div className="sh-rel" aria-busy={loading || undefined}>
      {loading && <Loader variant="overlay" label="Refreshing" />}
      <BlockRenderer blocks={def.build(data, { user, role, reload })} role={role} />
    </div>
  )
}

export function LiveView({ role, view }: LiveViewProps) {
  return <LiveViewContent key={`${role}:${view}`} role={role} view={view} />
}
