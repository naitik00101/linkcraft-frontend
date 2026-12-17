/**
 * Edge gate for /dashboard: visitors without an auth cookie are redirected to /login before any page renders.
 */

import { NextResponse, type NextRequest } from "next/server"
import { AUTH_COOKIES } from "@linkcraft/contracts"

export function middleware(request: NextRequest) {
  const { cookies, nextUrl } = request
  // Only checks that a cookie exists (cheap, edge-safe); the API still validates the token on every call.
  if (cookies.has(AUTH_COOKIES.access) || cookies.has(AUTH_COOKIES.session)) {
    return NextResponse.next()
  }
  // Remember where the user was going so login can send them back after sign-in.
  // console.debug("[middleware] no auth cookie, redirecting", nextUrl.pathname)
  const login = new URL("/login", request.url)
  login.searchParams.set("next", `${nextUrl.pathname}${nextUrl.search}`)
  return NextResponse.redirect(login)
}

export const config = { matcher: ["/dashboard/:path*"] }
