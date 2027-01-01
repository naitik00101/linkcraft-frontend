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
import { Inter, Manrope, Source_Code_Pro } from "next/font/google"
import { preload } from "react-dom"

import "./globals.css"
import "./styles/kit.css"
import "./styles/shell.css"
import "./styles/auth.css"
import "./styles/settings.css"
import "./styles/member.css"
import "./styles/freelancer.css"
import "./styles/company.css"
import "./styles/organizer.css"
import "./styles/public.css"
import "./styles/member-home.css"
import "./styles/freelancer-home.css"
import "./styles/company-home.css"
import "./styles/organizer-home.css"
import "./styles/talent.css"
import "./styles/settings-tabs.css"
import "./styles/people.css"
import "./styles/pages.css"
import "./styles/loader.css"
import { siteConfig } from "@/config/site"
import { DEFAULT_OG_IMAGE, getSiteUrl } from "@/lib/seo"
import { AuthProvider } from "@/components/auth/auth-provider"
import { EngagementProvider } from "@/components/engagement-provider"
import { Toaster } from "@/components/ui/toaster"
import { NavProgress } from "@/components/nav-progress"

const defaultTitle = `${siteConfig.name}: where connections become opportunities`

// Default SEO tags. Child pages set only their own title; "template" adds "| LinkCraft" after it.
export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: defaultTitle,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "LinkCraft",
    "startup marketplace",
    "jobs",
    "freelance projects",
    "freelancers",
    "events",
    "founders",
    "co-founders",
    "collaboration",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: defaultTitle,
    description: siteConfig.description,
    url: "/",
    images: [{ url: DEFAULT_OG_IMAGE, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteConfig.description,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
})

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-source-code-pro",
  display: "swap",
})

/**
 * The outer HTML shell for the whole site.
 * @param children - the layout or page for the current route.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  preload("/logo-mark.png", { as: "image" })
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} ${sourceCodePro.variable}`}
    >
      <body>
        <NavProgress />
        <a className="skip" href="#main">
          Skip to content
        </a>
        {/* EngagementProvider is inside AuthProvider because it needs the signed-in user to load saves/applications. */}
        <AuthProvider>
          <EngagementProvider>{children}</EngagementProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
}
