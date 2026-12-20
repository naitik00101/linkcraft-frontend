"use client"

/**
 * Always-visible top header shown on every marketing page: logo, main nav and auth actions.
 */

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { marketingConfig } from "@/config/marketing"
import { siteConfig } from "@/config/site"
import { buttonVariants } from "@/components/ui/button"
import { MainNav, useIsActive } from "@/components/main-nav"

export function Logo() {
  return (
    <Link href="/" className="logo">
      <i />
      {siteConfig.name}
    </Link>
  )
}

function AuthActions() {
  return (
    <div className="hr">
      <Link className={buttonVariants({ variant: "ghost" })} href="/login">
        Log in
      </Link>
      <Link className={buttonVariants()} href="/signup">
        Sign up
      </Link>
    </div>
  )
}

/** Plain white top bar: logo, nav and auth actions, with a mobile menu below 820px. */
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const isActive = useIsActive()
  const pathname = usePathname()
  // Close the mobile menu after navigating, otherwise it stays open over the new page.
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="topbar">
      <div className="hnav">
        <Logo />
        <MainNav />
        <AuthActions />
        <button
          className="bur"
          aria-label="Menu"
          aria-expanded={open}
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
        <Link href="/login">Log in</Link>
        <Link href="/signup">
          <b>Sign up free</b>
        </Link>
      </div>
    </header>
  )
}
