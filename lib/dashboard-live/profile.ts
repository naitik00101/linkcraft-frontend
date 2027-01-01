import { createElement } from "react"
import type { MyProfileView } from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import type { Block } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"
import { PortfolioCover } from "@/components/kit"
import { ListEditor } from "@/components/dashboard/freelancer/list-editor"

import { lines, live, locationField, locationValues, pipes, type ViewCtx } from "./common"

const field = (
  name: string,
  label: string,
  value: string,
  extra: Record<string, unknown> = {}
) => ({ name, label, value, ...extra })

type Project = MyProfileView["projects"][number]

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
        await api.profiles.update({
          headline: v.headline,
          about: v.about,
          ...locationValues(v),
          category: v.category,
          availability: v.availability,
          rate: v.rate,
          yearsExperience: Number(v.yearsExperience) || 0,
          skills: v.skills.split(",").map((s) => s.trim()).filter(Boolean),
          links: lines(v.links),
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
        locationField(profile),
        field("category", "Category", profile.category, { type: "select", options: ["", ...CATEGORIES] }),
        field("availability", "Availability", profile.availability, {
          type: "select",
          options: ["", ...AVAILABILITY],
        }),
        field("rate", "Starting rate", profile.rate),
        field("yearsExperience", "Years of experience", String(profile.yearsExperience), { type: "number" }),
        field("skills", "Skills (comma separated, up to 30)", profile.skills.join(", "), { full: true }),
        field("links", "Links (one per line, up to 10)", profile.links.join("\n"), { type: "textarea", full: true }),
        field(
          "experience",
          "Experience (one per line: Role | Organization | When)",
          profile.experience.map((x) => `${x.role} | ${x.org} | ${x.when}`).join("\n"),
          { type: "textarea", full: true }
        ),
        field("isPublic", "List me in the Freelancers directory", profile.isPublic ? "yes" : "no", {
          type: "select",
          options: ["yes", "no"],
        }),
      ],
      note: profile.isPublic
        ? `Public page: /freelancers/${profile.slug}`
        : "Your profile is hidden from search.",
    },
    { type: "spacer" },
    {
      type: "custom",
      node: createElement(ListEditor<Project>, {
        name: "projects",
        title: "Portfolio",
        noun: "project",
        items: profile.projects,
        max: 20,
        saveLabel: "Save portfolio",
        savedMessage: "Portfolio saved",
        onSaved: ctx.reload,
        fields: [
          { key: "title", label: "Title" },
          { key: "image", label: "Image link (https)", placeholder: "https://" },
          { key: "desc", label: "Description", multiline: true },
        ],
        preview: (p) => createElement(PortfolioCover, { title: p.title || "Untitled project", image: p.image }),
      }),
    },
  ]
}

export const profileView = (title: string) =>
  live({
    load: () => api.profiles.mine(),
    build: (profile: MyProfileView, ctx) => profileBlocks(profile, ctx, title),
  })
