"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

type Phase = "idle" | "run" | "end"

export function NavProgress() {
  const pathname = usePathname()
  const [phase, setPhase] = React.useState<Phase>("idle")
  const show = React.useRef<number | undefined>(undefined)
  const done = React.useRef<number | undefined>(undefined)
  const guard = React.useRef<number | undefined>(undefined)

  const finish = React.useCallback(() => {
    window.clearTimeout(show.current)
    window.clearTimeout(guard.current)
    setPhase((p) => (p === "run" ? "end" : p))
    window.clearTimeout(done.current)
    done.current = window.setTimeout(() => setPhase("idle"), 500)
  }, [])

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null
      if (!(a instanceof HTMLAnchorElement) || a.hasAttribute("download") || a.hasAttribute("data-no-progress")) return
      if (a.target && a.target !== "_self") return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      window.clearTimeout(done.current)
      window.clearTimeout(show.current)
      window.clearTimeout(guard.current)
      setPhase("idle")
      show.current = window.setTimeout(() => setPhase("run"), 120)
      guard.current = window.setTimeout(finish, 10_000)
    }
    document.addEventListener("click", onClick, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      window.clearTimeout(show.current)
      window.clearTimeout(done.current)
      window.clearTimeout(guard.current)
    }
  }, [finish])

  React.useEffect(() => {
    finish()
  }, [pathname, finish])

  return <div className="lc-nav" data-state={phase} aria-hidden="true" />
}
