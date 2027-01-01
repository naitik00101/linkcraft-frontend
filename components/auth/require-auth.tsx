"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { landingRole, visibleRoles } from "@linkcraft/contracts"

import { sameViewElsewhere } from "@/config/dashboard"
import { withNext } from "@/lib/auth/session"
import { Loader } from "@/components/ui/loader"
import { useAuth } from "@/components/auth/auth-provider"

/** Keeps signed-out visitors out of /dashboard and sends users to a workspace they hold a role for. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth()
  const router = useRouter()
  const { role, view } = useParams<{ role?: string; view?: string[] }>()

  const wanted = view?.[0]

  const allowed = Boolean(user && role && user.roles.some((r) => r === role))

  // Redirect only after auth status is known, so a refresh doesn't bounce a logged-in user to /login.
  React.useEffect(() => {
    // console.debug("[require-auth] status", status, "role", role)
    if (status === "unauthenticated") {
      const { pathname, search } = window.location
      router.replace(withNext("/login", `${pathname}${search}`))
    } else if (user && !allowed) {
      const home = landingRole(user)
      const same = wanted ? sameViewElsewhere(wanted, [home, ...visibleRoles(user)]) : null
      router.replace(same ? `${same}${window.location.search}` : `/dashboard/${home}`)
    }
  }, [status, user, allowed, wanted, router])

  // Show a placeholder (never the protected content) while loading or redirecting.
  if (!allowed) return <Loader variant="page" label="Checking your session" />
  return <>{children}</>
}
