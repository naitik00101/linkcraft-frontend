"use client"

import * as React from "react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main id="main" className="sec">
      <div className="w" style={{ maxWidth: 640 }}>
        <div className="pc">
          <div className="dnote warn" role="alert">
            Something unexpected happened while loading your workspace.
          </div>
          <h2>We could not load this view</h2>
          <p className="mut">
            Please try again, or return to your dashboard home.
          </p>
          <div className="acts" style={{ marginTop: 20 }}>
            <Button onClick={() => reset()}>Try again</Button>
            <Link
              className={buttonVariants({ variant: "light" })}
              href="/dashboard"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
