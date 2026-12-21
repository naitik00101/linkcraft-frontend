/**
 * Shared shell for the sign-in pages: login, signup, reset, reset-password, verify-email, onboarding.
 * "(auth)" is a route group, so it adds no segment to the URL.
 *
 * Server component. Desktop: split screen, a navy brand panel on the left (logo, brand line and
 * what an account unlocks) and the form card on the right. Mobile: the brand panel is hidden and
 * the card shows its own logo. No site header or footer on purpose, so the user focuses on the form.
 */

import type { Metadata } from "next"

import { Logo } from "@/components/site-header"
import { Icon, type IconName } from "@/components/icons"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

/** What signing in unlocks; mirrors the three audiences on the home page. */
const BENEFITS: { icon: IconName; text: string }[] = [
  { icon: "briefcase", text: "Apply to jobs, projects and collaborations" },
  { icon: "calendar", text: "Register for events or join their staff" },
  { icon: "users", text: "Hire freelancers and build your team" },
]

/**
 * Wraps an auth page with the brand panel and the form card.
 * @param children - the auth page (its heading and form) for the current URL.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo />
        <div>
          <h2>Build what matters.</h2>
          <p>
            One account for discovering opportunities, showcasing your work and
            finding the people to build with.
          </p>
          <ul>
            {BENEFITS.map((b) => (
              <li key={b.text}>
                <span>
                  <Icon name={b.icon} size={18} />
                </span>
                {b.text}
              </li>
            ))}
          </ul>
        </div>
        <small>© 2026 LinkCraft</small>
      </aside>
      <div className="auth-main">
        <div className="box">
          <Logo />
          {children}
        </div>
      </div>
    </div>
  )
}
