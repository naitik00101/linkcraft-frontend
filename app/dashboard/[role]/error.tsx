"use client"

import * as React from "react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"

export default function RoleError({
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
    <div className="pg-state pg-in">
      <div className="pg-card" role="alert">
        <h1>We could not load this view</h1>
        <p>Please try again, or go back to your dashboard home.</p>
        <div className="pg-acts">
          <Button onClick={() => reset()}>Try again</Button>
          <Link
            className={buttonVariants({ variant: "light" })}
            href="/dashboard"
          >
            Dashboard home
          </Link>
        </div>
      </div>
    </div>
  )
}
