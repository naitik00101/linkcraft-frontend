"use client"

/**
 * Always-visible top header shown on every marketing page: logo, main nav and auth actions.
 */

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { marketingConfig } from "@/config/marketing"
import { siteConfig } from "@/config/site"
import { useAuth } from "@/components/auth/auth-provider"
import { buttonVariants } from "@/components/ui/button"
import { MainNav, useIsActive } from "@/components/main-nav"

/**
 * Brand lock-up used in the header, footer, auth pages and dashboard sidebar:
 * the supplied logo mark + the "LINKCRAFT" wordmark ("Link" navy, "Craft" Royal Blue).
 * CSS uppercases the text; the accessible name stays the real brand name.
 */
export function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${siteConfig.name} home`}>
      <Image src="/logo-mark.png" alt="" width={30} height={30} priority />
      <span aria-hidden="true">
        Link<em>Craft</em>
      </span>
    </Link>
  )
}

/** Handoff buttons: "Log in" is the secondary (outlined) style, "Sign Up" the primary fill. */
function AuthActions({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return (
      <div className="hr">
        <Link className={buttonVariants()} href="/dashboard">
          Dashboard
        </Link>
      </div>
    )
  }
  return (
    <div className="hr">
      <Link className={buttonVariants({ variant: "light" })} href="/login">
        Log in
      </Link>
      <Link className={buttonVariants()} href="/signup">
        Sign Up
      </Link>
    </div>
  )
}

/** Plain white top bar: logo, nav and auth actions, with a mobile menu below 820px. */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const isActive = useIsActive()
  const pathname = usePathname()
  // Pages are pre-rendered without a user, so the sign-in links show until the session is restored.
  const signedIn = useAuth().status === "authenticated"
  // Close the mobile menu after navigating, otherwise it stays open over the new page.
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="topbar">
      <div className="hnav">
        <Logo />
        <MainNav />
        <AuthActions signedIn={signedIn} />
        <button
          className="bur"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mm"
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
      <div className={"mm" + (open ? " o" : "")} id="mm">
        {[...marketingConfig.mainNav, ...marketingConfig.resourcesNav].map(
          (item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {item.title}
            </Link>
          )
        )}
        {signedIn ? (
          <Link href="/dashboard">
            <b>Dashboard</b>
          </Link>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/signup">
              <b>Sign up free</b>
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
