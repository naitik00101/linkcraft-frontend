import type { FooterColumn, NavItem } from "@/types"

export const marketingConfig = {
  mainNav: [
    { title: "Explore", href: "/explore" },
    { title: "Freelancers", href: "/freelancers" },
    { title: "Events", href: "/events" },
    { title: "For Founders", href: "/founders" },
  ] satisfies NavItem[],
  // "Explore" dropdown from the handoff site map. ?tab= pre-selects the matching tab on /explore.
  exploreNav: [
    { title: "Jobs", href: "/explore?tab=job", description: "Full-time, part-time and internships" },
    { title: "Projects", href: "/explore?tab=project", description: "Freelance and contract work" },
    { title: "Events", href: "/explore?tab=event", description: "Meetups, workshops and conferences" },
    { title: "Collaborations", href: "/explore?tab=collab", description: "Co-founders and partners" },
  ] satisfies NavItem[],
  resourcesNav: [
    {
      title: "How it works",
      href: "/how-it-works",
      description: "Five steps from sign-up to collaboration",
    },
    {
      title: "For freelancers",
      href: "/for-freelancers",
      description: "Portfolio, services and proposals",
    },
    { title: "About", href: "/about", description: "What LinkCraft is for" },
    {
      title: "Contact",
      href: "/contact",
      description: "Questions and support",
    },
  ] satisfies NavItem[],
  footerNav: [
    {
      title: "Discover",
      items: [
        { title: "Explore opportunities", href: "/explore" },
        { title: "Find freelancers", href: "/freelancers" },
        { title: "Discover events", href: "/events" },
      ],
    },
    {
      title: "For",
      items: [
        { title: "Founders and companies", href: "/founders" },
        { title: "Freelancers", href: "/for-freelancers" },
        { title: "Event organizers", href: "/events?tab=staff" },
      ],
    },
    {
      title: "Company",
      items: [
        { title: "How it works", href: "/how-it-works" },
        { title: "About", href: "/about" },
        { title: "Help and contact", href: "/contact" },
      ],
    },
    {
      title: "Legal",
      items: [
        { title: "Privacy Policy", href: "/legal#privacy" },
        { title: "Terms of Service", href: "/legal#terms" },
        { title: "Trust and safety", href: "/legal#safety" },
      ],
    },
  ] satisfies FooterColumn[],
}
