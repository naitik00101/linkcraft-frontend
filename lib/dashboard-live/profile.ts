/**
 * Profile editor views shared by member and freelancer dashboards.
 * Renders the completeness meter and structured form for headline, skills, portfolio, and experience.
 */

import type { MyProfileView } from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES, CITIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import type { Block } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"

import { lines, live, pipes, type ViewCtx } from "./common"

// Shorthand builder for profile form field configs.
const field = (
  name: string,
  label: string,
  value: string,
  extra: Record<string, unknown> = {}
) => ({ name, label, value, ...extra })

// Builds the completeness progress bar and full profile form, parsing pipe-delimited portfolio/experience lines on save.
export function profileBlocks(profile: MyProfileView, ctx: ViewCtx, title: string): Block[] {
  return [
    header(title, "Your public profile. Freelancers appear in search once a headline is set."),
    {
      type: "progress",
      value: profile.completeness,
      label: "Profile completeness",
      hint: `${profile.completeness}%`,
    },
    { type: "spacer" },
    {
      type: "form",
      title: "Profile",
      submitLabel: "Save profile",
      onSubmit: async (v) => {
        // console.debug("[profile] saving profile", { isPublic: v.isPublic === "yes", skills: v.skills })
        await api.profiles.update({
          headline: v.headline,
          about: v.about,
          city: v.city,
          category: v.category,
          availability: v.availability,
          rate: v.rate,
          yearsExperience: Number(v.yearsExperience) || 0,
          skills: v.skills.split(",").map((s) => s.trim()).filter(Boolean),
          links: lines(v.links),
          projects: lines(v.projects).map((l) => {
            const [title, desc = ""] = pipes(l)
            return { title, desc }
          }),
          experience: lines(v.experience).map((l) => {
            const [role, org = "", when = ""] = pipes(l)
            return { role, org, when }
          }),
          isPublic: v.isPublic === "yes",
        })
        ctx.reload()
        return "Profile saved"
      },
      fields: [
        field("headline", "Headline", profile.headline, { full: true }),
        field("about", "About", profile.about, { type: "textarea", full: true }),
        field("city", "City", profile.city, { type: "select", options: ["", ...CITIES] }),
        field("category", "Category", profile.category, { type: "select", options: ["", ...CATEGORIES] }),
        field("availability", "Availability", profile.availability, {
          type: "select",
          options: ["", ...AVAILABILITY],
        }),
        field("rate", "Starting rate", profile.rate),
        field("yearsExperience", "Years of experience", String(profile.yearsExperience), { type: "number" }),
        field("skills", "Skills (comma separated)", profile.skills.join(", "), { full: true }),
        field("links", "Links (one per line)", profile.links.join("\n"), { type: "textarea", full: true }),
        field(
          "projects",
          "Portfolio (one per line: Title | Description)",
          profile.projects.map((p) => `${p.title} | ${p.desc}`).join("\n"),
          { type: "textarea", full: true }
        ),
        field(
          "experience",
          "Experience (one per line: Role | Organization | When)",
          profile.experience.map((x) => `${x.role} | ${x.org} | ${x.when}`).join("\n"),
          { type: "textarea", full: true }
        ),
        field("isPublic", "Show my profile in search", profile.isPublic ? "yes" : "no", {
          type: "select",
          options: ["yes", "no"],
        }),
      ],
      note: profile.isPublic
        ? `Public page: /freelancers/${profile.slug}`
        : "Your profile is hidden from search.",
    },
  ]
}

// Creates a live view that fetches the user's own profile and renders the editor with the given title.
export const profileView = (title: string) =>
  live({
    load: () => api.profiles.mine(),
    build: (profile: MyProfileView, ctx) => profileBlocks(profile, ctx, title),
  })
