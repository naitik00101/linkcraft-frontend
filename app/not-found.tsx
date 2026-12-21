import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="sec">
      <div className="w" style={{ maxWidth: 640 }}>
        <div className="pc">
          <span className="eb">Page not found</span>
          <h2 style={{ marginTop: 8 }}>We could not find that page</h2>
          <p className="mut">
            The link may be out of date, or the page may have moved.
          </p>
          <div className="acts" style={{ marginTop: 20 }}>
            <Link className={buttonVariants()} href="/">
              Go home
            </Link>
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
