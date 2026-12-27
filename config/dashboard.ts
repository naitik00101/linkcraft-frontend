import type { DashboardRole, DashboardRoleConfig } from "@/types/dashboard"

/** Navigation for each workspace. */
export const dashboardConfig: Record<DashboardRole, DashboardRoleConfig> = {
  member: {
    role: "member",
    label: "Member",
    nav: [
      { view: "dashboard", title: "Home", icon: "home" },
      { view: "jobs", title: "Jobs for you", icon: "briefcase" },
      { view: "applications", title: "Applications", icon: "file" },
      { view: "crew", title: "Crew and volunteer", icon: "userplus" },
      { view: "profile", title: "Profile", icon: "user", hidden: true },
      { view: "explore", title: "Explore", icon: "search", section: "shared", href: "/explore" },
      { view: "events", title: "Events", icon: "ticket", section: "shared" },
      { view: "messages", title: "Messages", icon: "msg", section: "shared" },
      { view: "saved", title: "Saved", icon: "bookmark", section: "shared" },
      { view: "settings", title: "Settings", icon: "sliders", section: "account" },
    ],
  },
  freelancer: {
    role: "freelancer",
    label: "Freelancer",
    nav: [
      { view: "dashboard", title: "Home", icon: "home" },
      { view: "profile", title: "Profile and portfolio", icon: "idcard" },
      { view: "services", title: "Services", icon: "layers" },
      { view: "projects", title: "Find projects", icon: "search" },
      { view: "proposals", title: "Proposals", icon: "send" },
      { view: "explore", title: "Explore", icon: "search", section: "shared", href: "/explore" },
      { view: "events", title: "Events", icon: "ticket", section: "shared" },
      { view: "messages", title: "Messages", icon: "msg", section: "shared" },
      { view: "saved", title: "Saved", icon: "bookmark", section: "shared" },
      { view: "settings", title: "Settings", icon: "sliders", section: "account" },
    ],
  },
  company: {
    role: "company",
    label: "Company",
    nav: [
      { view: "dashboard", title: "Home", icon: "home" },
      { view: "profile", title: "Company page", icon: "building" },
      { view: "opportunities", title: "Opportunities", icon: "briefcase" },
      { view: "applications", title: "Applicants", icon: "users" },
      { view: "talent", title: "Find talent", icon: "search" },
      { view: "post", title: "Post opportunity", icon: "plus", hidden: true },
      { view: "manage", title: "Manage events", icon: "calendar", section: "events" },
      { view: "registrations", title: "Registrations", icon: "list", section: "events" },
      { view: "staff", title: "Crew", icon: "userplus", section: "events" },
      { view: "create", title: "Create event", icon: "plus", section: "events", hidden: true },
      { view: "explore", title: "Explore", icon: "search", section: "shared", href: "/explore" },
      { view: "events", title: "Events", icon: "ticket", section: "shared" },
      { view: "messages", title: "Messages", icon: "msg", section: "shared" },
      { view: "saved", title: "Saved", icon: "bookmark", section: "shared" },
      { view: "settings", title: "Settings", icon: "sliders", section: "account" },
    ],
  },
  organizer: {
    role: "organizer",
    label: "Organizer",
    nav: [
      { view: "dashboard", title: "Home", icon: "home" },
      { view: "profile", title: "Organizer page", icon: "building" },
      { view: "manage", title: "Manage events", icon: "calendar" },
      { view: "registrations", title: "Registrations", icon: "list" },
      { view: "staff", title: "Crew", icon: "userplus" },
      { view: "create", title: "Create event", icon: "plus", hidden: true },
      { view: "applications", title: "Crew applications", icon: "file", hidden: true },
      { view: "participants", title: "Participants", icon: "users", hidden: true },
      { view: "explore", title: "Explore", icon: "search", section: "shared", href: "/explore" },
      { view: "events", title: "Events", icon: "ticket", section: "shared" },
      { view: "messages", title: "Messages", icon: "msg", section: "shared" },
      { view: "saved", title: "Saved", icon: "bookmark", section: "shared" },
      { view: "settings", title: "Settings", icon: "sliders", section: "account" },
    ],
  },
  admin: {
    role: "admin",
    label: "Administrator",
    banner: {
      tone: "warn",
      text: "Admin access is permission-controlled. Every action on this screen is recorded in the audit log.",
    },
    nav: [
      { view: "dashboard", title: "Dashboard", icon: "home" },
      { view: "users", title: "Users", icon: "user" },
      { view: "orgs", title: "Organizations", icon: "building" },
      { view: "listings", title: "Listings", icon: "list" },
      { view: "reports", title: "Reports", icon: "flag" },
      { view: "verification", title: "Verification", icon: "shield" },
      { view: "moderation", title: "Moderation", icon: "eye" },
      { view: "audit", title: "Audit logs", icon: "log" },
    ],
  },
}

export const dashboardRoles = Object.values(dashboardConfig)

export const isDashboardRole = (value: string): value is DashboardRole =>
  value in dashboardConfig
