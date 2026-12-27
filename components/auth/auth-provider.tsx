"use client"

/**
 * Holds the signed-in user for the whole app and restores it on page load from the session cookie + /me.
 */

import * as React from "react"
import { useRouter } from "next/navigation"
import { landingRole, type AuthUser, type SignInDto } from "@linkcraft/contracts"

import { authApi } from "@/lib/api/auth"
import { setErrorHandler, setUnauthorizedHandler } from "@/lib/api/client"
import { displayName } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { hasSessionCookie } from "@/lib/auth/session"

type AuthStatus = "loading" | "authenticated" | "unauthenticated"

function normalizeUser(user: AuthUser): AuthUser {
  return {
    ...user,
    name: displayName(user),
    roles: Array.isArray(user.roles) && user.roles.length > 0 ? user.roles : ["member"],
  }
}

interface AuthContextValue {
  user: AuthUser | null
  status: AuthStatus
  signIn: (dto: SignInDto) => Promise<AuthUser>
  completeGoogleSignIn: (code: string) => Promise<AuthUser>
  refreshUser: () => Promise<AuthUser | null>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = React.useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>")
  return value
}

export function useRedirectIfSignedIn(next: string | null): void {
  const { user, status } = useAuth()
  const router = useRouter()
  React.useEffect(() => {
    if (status === "authenticated" && user) router.replace(next ?? `/dashboard/${landingRole(user)}`)
  }, [status, user, next, router])
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [status, setStatus] = React.useState<AuthStatus>("loading")

  // Runs once on mount: wires the API client's 401/error hooks, then restores the session if a cookie exists.
  React.useEffect(() => {
    // When the API client gives up refreshing a token, drop local auth state so RequireAuth redirects.
    setUnauthorizedHandler(() => {
      setUser(null)
      setStatus("unauthenticated")
    })

    // One place shows network/server/rate-limit errors so components don't each need a toast.
    setErrorHandler((message) => toast(message))

    // `cancelled` stops a late /me response from updating state after unmount.
    let cancelled = false
    if (!hasSessionCookie()) {
      // No cookie means no point calling /me; skip the network round trip.
      setStatus("unauthenticated")
    } else {
      // console.debug("[auth] restoring session via /me")
      authApi
        .me()
        .then((me) => {
          if (cancelled) return
          setUser(normalizeUser(me))
          setStatus("authenticated")
        })
        .catch(() => {
          if (cancelled) return
          setUser(null)
          setStatus("unauthenticated")
        })
    }
    return () => {
      cancelled = true
      setUnauthorizedHandler(null)
      setErrorHandler(null)
    }
  }, [])

  const signIn = React.useCallback(async (dto: SignInDto) => {
    const { user } = await authApi.signIn(dto)
    const normalized = normalizeUser(user)
    setUser(normalized)
    setStatus("authenticated")
    return normalized
  }, [])

  const completeGoogleSignIn = React.useCallback(async (code: string) => {
    const { user } = await authApi.googleExchange(code)
    const normalized = normalizeUser(user)
    setUser(normalized)
    setStatus("authenticated")
    return normalized
  }, [])

  const refreshUser = React.useCallback(async () => {
    try {
      const me = await authApi.me()
      const normalized = normalizeUser(me)
      setUser(normalized)
      setStatus("authenticated")
      return normalized
    } catch {
      setUser(null)
      setStatus("unauthenticated")
      return null
    }
  }, [])

  const signOut = React.useCallback(async () => {
    await authApi.signOut()
    // Full reload (not router.push) so every in-memory cache from the old user is wiped.
    window.location.replace("/login")
  }, [])

  const value = React.useMemo(
    () => ({
      user,
      status,
      signIn,
      completeGoogleSignIn,
      refreshUser,
      signOut,
    }),
    [user, status, signIn, completeGoogleSignIn, refreshUser, signOut]
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
