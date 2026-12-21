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
    <main className="sec">
      <div className="w" style={{ maxWidth: 640 }}>
        <div className="pc">
          <div className="dnote warn" role="alert">
            Something unexpected happened while loading this page.
          </div>
          <h2>We could not complete that request</h2>
          <p className="mut">
            Please try again, or head back to the home page.
          </p>
          <div className="acts" style={{ marginTop: 20 }}>
            <Button onClick={() => reset()}>Try again</Button>
            <Link className={buttonVariants({ variant: "light" })} href="/">
              Go home
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
