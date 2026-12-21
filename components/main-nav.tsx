"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import type { NavItem } from "@/types"
import { marketingConfig } from "@/config/marketing"

/**
 * Main navigation with active-link highlighting and the two dropdowns from the handoff:
 * "Explore" (Jobs, Projects, Events, Collaborations) and "Resources".
 * Dropdowns open on hover and on keyboard focus (CSS :focus-within), so no JS state is needed.
 */

export function useIsActive() {
  const pathname = usePathname() || "/"
  // "/" must match exactly, otherwise it would be active on every page; others also match child routes.
  return (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/")
}

/**
 * One nav dropdown: a trigger link plus a panel of described links.
 * @param label - trigger text.
 * @param href - where the trigger itself goes (keeps it useful on touch and without hover).
 * @param items - panel links; `description` renders as the grey second line.
 * @param active - marks the trigger as the current section.
 */
function NavDropdown({
  label,
  href,
  items,
  active,
}: {
  label: string
  href: string
  items: NavItem[]
  active: boolean
}) {
  return (
    <div className="dd">
      <Link href={href} aria-current={active ? "page" : undefined}>
        {label}
      </Link>
      <div className="pop">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.title}
            {item.description && <small>{item.description}</small>}
          </Link>
        ))}
      </div>
    </div>
  )
}

export function MainNav() {
  const isActive = useIsActive()
  const { mainNav, exploreNav, resourcesNav } = marketingConfig
  // The first main item ("Explore") is rendered as a dropdown; the rest are plain links.
  const [explore, ...links] = mainNav

  return (
    <nav className="menu" aria-label="Main">
      <NavDropdown
        label={explore.title}
        href={explore.href}
        items={exploreNav}
        active={isActive(explore.href)}
      />
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
        >
          {item.title}
        </Link>
      ))}
      <NavDropdown
        label="Resources"
        href="/how-it-works"
        items={resourcesNav}
        active={resourcesNav.some((r) => isActive(r.href))}
      />
    </nav>
  )
}
