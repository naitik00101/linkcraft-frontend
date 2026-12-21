import Link from "next/link"

import { ThreadsVideo } from "@/components/threads-video"

/**
 * Page header band used at the top of every public page except the home page.
 *
 * Visual (see globals.css §6): light-blue gradient band, left-aligned title on the
 * page container, optional pill link above, description and an actions slot
 * (search bar or buttons) underneath. `illustration` renders below the copy and may
 * overlap the next section (product mock-up windows on the founders/freelancers pages).
 *
 * Variants
 *   compact  standard page header (explore, events, freelancers, about, contact…)
 *   video    taller header with a faint looping texture video (founders, for-freelancers)
 *   nav      detail pages: no header band at all; the sticky site header is enough
 */
interface HeroProps {
  variant?: "video" | "compact" | "nav"
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  pill?: { text: string; href: string }
  illustration?: React.ReactNode
}

export function Hero({
  variant = "compact",
  title,
  description,
  actions,
  pill,
  illustration,
}: HeroProps) {
  // Detail pages render their own profile header inside the page, so no band here.
  if (variant === "nav") return null

  return (
    <>
      <div className="pad" id="top">
        <div className={variant === "video" ? "hcard" : "hcard sm"}>
          {variant === "video" && <ThreadsVideo />}
          <header className="h">
            {pill && (
              <Link className="pill fade" href={pill.href}>
                {pill.text} ›
              </Link>
            )}
            <h1 className="fade">{title}</h1>
            {description && <p className="sub fade">{description}</p>}
            {actions}
          </header>
          {illustration}
        </div>
      </div>
      <div className="gap" />
    </>
  )
}
