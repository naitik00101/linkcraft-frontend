"use client"

/**
 * Marketing site headers: the in-hero nav (with mobile menu) and the sticky bar shown after scrolling.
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

/** Navigation inside the hero card, with the mobile menu. */
export function HeroNav() {
  const [open, setOpen] = useState(false)
  const isActive = useIsActive()
  const pathname = usePathname()
  // Close the mobile menu after navigating, otherwise it stays open over the new page.
  useEffect(() => setOpen(false), [pathname])

  return (
    <>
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
    </>
  )
}

/** Fixed bar that slides in once the hero has scrolled away. */
export function StickyHeader() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 380)
    // Run once so a page restored mid-scroll shows the right state immediately.
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className={"sticky" + (show ? " show" : "")}>
      <div className="hnav">
        <Logo />
        <MainNav />
        <AuthActions />
      </div>
    </div>
  )
}
