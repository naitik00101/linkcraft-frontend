/**
 * Shared shell for the sign-in pages: login, signup, reset, reset-password, verify-email.
 * "(auth)" is a route group, so it adds no segment to the URL.
 *
 * Server component: a centered box with the logo; each page drops its form inside.
 * There is no site header or footer here on purpose, so the user focuses on the form.
 */

import Link from "next/link"

import { Logo } from "@/components/site-header"

/**
 * Centers the auth page content in a card with the LinkCraft logo on top.
 * @param children - the auth page (its form) for the current URL.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="auth">
      <div className="box">
        <Logo />
        {children}
      </div>
    </div>
  )
}
