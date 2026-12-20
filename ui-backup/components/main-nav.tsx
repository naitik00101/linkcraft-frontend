"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { marketingConfig } from "@/config/marketing"

/**
 * Main navigation with active-link highlighting and the Resources dropdown.
 */

export function useIsActive() {
  const pathname = usePathname() || "/"
  // "/" must match exactly, otherwise it would be active on every page; others also match child routes.
  return (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/")
}

export function MainNav() {
  const isActive = useIsActive()
  const current = (href: string) =>
    isActive(href) ? ("page" as const) : undefined
  const { mainNav, resourcesNav } = marketingConfig

  return (
    <nav className="menu" aria-label="Main">
      {mainNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={current(item.href)}
        >
          {item.title}
        </Link>
      ))}
      <div className="dd">
        <Link
          href="/how-it-works"
          tabIndex={0}
          aria-current={
            resourcesNav.some((r) => isActive(r.href)) ? "page" : undefined
          }
        >
          Resources
        </Link>
        <div className="pop">
          {resourcesNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current(item.href)}
            >
              {item.title}
              <small>{item.description}</small>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
