import type { DashboardRole, DashboardRoleConfig } from "@/types/dashboard"

/** Navigation, identity and notifications for each workspace. Views live in `data/dashboard`. */
export const dashboardConfig: Record<DashboardRole, DashboardRoleConfig> = {
  member: {
    role: "member",
    label: "Member",
    user: "Aarav Sharma",
    subtitle: "Member",
    nav: [
      { view: "dashboard", title: "Dashboard", icon: "home" },
      { view: "profile", title: "Profile", icon: "user" },
      { view: "applications", title: "Applications", icon: "file" },
      { view: "events", title: "My events", icon: "calendar" },
      { view: "messages", title: "Messages", icon: "msg" },
      { view: "saved", title: "Saved", icon: "bookmark" },
      { view: "settings", title: "Settings", icon: "sliders" },
    ],
    notifications: [],
  },
  freelancer: {
    role: "freelancer",
    label: "Freelancer",
    user: "Ananya Desai",
    subtitle: "Freelancer",
    nav: [
      { view: "dashboard", title: "Dashboard", icon: "home" },
      { view: "profile", title: "Profile and portfolio", icon: "user" },
      { view: "services", title: "My services", icon: "layers" },
      { view: "projects", title: "Find projects", icon: "search" },
      { view: "proposals", title: "Proposals", icon: "file" },
      { view: "messages", title: "Messages", icon: "msg" },
      { view: "settings", title: "Settings", icon: "sliders" },
    ],
    notifications: [],
  },
  company: {
    role: "company",
    label: "Company / Founder",
    user: "Priya Nair",
    subtitle: "Northwind Labs",
    nav: [
      { view: "dashboard", title: "Dashboard", icon: "home" },
      { view: "profile", title: "Company profile", icon: "building" },
      { view: "post", title: "Post opportunity", icon: "plus" },
      { view: "applications", title: "Applications", icon: "file" },
      { view: "talent", title: "Find talent", icon: "search" },
      { view: "messages", title: "Messages", icon: "msg" },
      { view: "settings", title: "Settings", icon: "sliders" },
    ],
    notifications: [],
  },
  organizer: {
    role: "organizer",
    label: "Event organizer",
    user: "Neha Joshi",
    subtitle: "Orbit Events",
    nav: [
      { view: "dashboard", title: "Dashboard", icon: "home" },
      { view: "profile", title: "Organizer profile", icon: "building" },
      { view: "create", title: "Create event", icon: "plus" },
      { view: "manage", title: "Manage events", icon: "calendar" },
      { view: "staff", title: "Staff requirements", icon: "users" },
      { view: "applications", title: "Applications", icon: "file" },
      { view: "registrations", title: "Registrations", icon: "ticket" },
      { view: "participants", title: "Participants", icon: "list" },
      { view: "messages", title: "Messages", icon: "msg" },
      { view: "settings", title: "Settings", icon: "sliders" },
    ],
    notifications: [],
  },
  admin: {
    role: "admin",
    label: "Administrator",
    user: "Admin on duty",
    subtitle: "Admin",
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
    notifications: [],
  },
}

export const dashboardRoles = Object.values(dashboardConfig)

export const isDashboardRole = (value: string): value is DashboardRole =>
  value in dashboardConfig
