import Link from "next/link"

import { HeroNav } from "@/components/site-header"
import { ThreadsVideo } from "@/components/threads-video"

interface HeroProps {
  /** `video`: home-style with thread animation. `compact`: page header. `nav`: menu only. */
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
  return (
    <>
      <div className="pad" id="top">
        <div
          className={variant === "video" ? "hcard" : "hcard sm"}
          style={variant === "nav" ? { paddingBottom: 6 } : undefined}
        >
          {variant === "video" && <ThreadsVideo />}
          <HeroNav />
          {variant !== "nav" && (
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
          )}
          {illustration}
        </div>
      </div>
      {variant !== "nav" && <div className="gap" />}
    </>
  )
}
