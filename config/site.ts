export const siteConfig = {
  name: "LinkCraft",
  tagline: "Build what matters",
  description:
    "LinkCraft is a startup marketplace: find jobs, freelance projects, events and collaborators, and build a profile people can trust.",
  /**
   * Public pages are rendered on a server that runs in UTC, so dates are always shown in this zone.
   * Without it an evening event in India would show the wrong hour, and sometimes the wrong day.
   */
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
} as const

export type SiteConfig = typeof siteConfig
