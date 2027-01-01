import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main id="main" className="pg-state">
      <div className="pg-card">
        <div className="pg-code">404</div>
        <h1>We could not find that page</h1>
        <p>The link may be out of date, or the page may have moved.</p>
        <div className="pg-acts">
          <Link className={buttonVariants()} href="/">
            Go home
          </Link>
          <Link
            className={buttonVariants({ variant: "light" })}
            href="/explore"
          >
            Explore LinkCraft
          </Link>
        </div>
      </div>
    </main>
  )
}
