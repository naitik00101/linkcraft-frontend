"use client"

import { useEffect, useRef } from "react"

/** Seamless looping thread animation used as the hero and CTA background. */
export function ThreadsVideo({
  preload = "auto",
}: {
  preload?: "auto" | "metadata"
}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current?.pause()
    }
  }, [])

  return (
    <video
      ref={ref}
      className="threads"
      src="/threads.mp4"
      autoPlay
      muted
      loop
      playsInline
      preload={preload}
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}
