"use client"

import * as React from "react"
import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"

export default function AppError({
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
    <main id="main" className="pg-state">
      <div className="pg-card" role="alert">
        <div className="pg-code">Oops</div>
        <h1>Something went wrong</h1>
        <p>We could not load this page. Please try again, or head back home.</p>
        <div className="pg-acts">
          <Button onClick={() => reset()}>Try again</Button>
          <Link className={buttonVariants({ variant: "light" })} href="/">
            Go home
          </Link>
        </div>
      </div>
    </main>
  )
}
