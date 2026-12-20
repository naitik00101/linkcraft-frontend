/**
 * Root layout: global styles, fonts, and the auth + engagement providers every page shares.
 *
 * Used by: every route in the app (Next.js wraps all pages in this file).
 * Server component: it only renders static <html>/<head> markup; the providers it
 * renders are client components that take over in the browser.
 * Data flow: AuthProvider (loads the signed-in user) → EngagementProvider (loads that
 * user's saves/applications) → every page below can read both through React context.
 */

import type { Metadata } from "next"

import "./globals.css"
import { AuthProvider } from "@/components/auth/auth-provider"
import { EngagementProvider } from "@/components/engagement-provider"

// Default SEO tags. Child pages set only their own title; "template" adds "| LinkCraft" after it.
export const metadata: Metadata = {
  title: {
    default: "LinkCraft: where connections become opportunities",
    template: "%s | LinkCraft",
  },
  description:
    "LinkCraft is a startup marketplace: find jobs, freelance projects, events and collaborators, and build a profile people can trust.",
}

/**
 * The outer HTML shell for the whole site.
 * @param children - the layout or page for the current route.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect opens the font server connections early so text renders sooner. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        {/* Fonts are loaded from Google Fonts. Swap for next/font/google if you want them self-hosted. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* EngagementProvider is inside AuthProvider because it needs the signed-in user to load saves/applications. */}
        <AuthProvider>
          <EngagementProvider>{children}</EngagementProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
