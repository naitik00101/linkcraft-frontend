import { createElement } from "react"
import type { MyProfileView } from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import type { Block } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"
import { PortfolioCover } from "@/components/kit"
import { ListEditor } from "@/components/dashboard/freelancer/list-editor"

import { lines, live, locationField, locationValues, type ViewCtx } from "./common"

const field = (
  name: string,
  label: string,
  value: string,
  extra: Record<string, unknown> = {}
) => ({ name, label, value, ...extra })

type Project = MyProfileView["projects"][number]
type Experience = MyProfileView["experience"][number]

export function profileBlocks(profile: MyProfileView, ctx: ViewCtx, title: string, freelancer: boolean): Block[] {
  const blocks: Block[] = [
    header(
      title,
      freelancer
        ? "Your public profile. Freelancers appear in search once a headline is set."
        : "Companies and organizers see this profile when you apply."
    ),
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
          rate: freelancer ? v.rate : undefined,
          yearsExperience: Number(v.yearsExperience) || 0,
          skills: v.skills.split(",").map((s) => s.trim()).filter(Boolean),
          links: lines(v.links),
          isPublic: freelancer ? v.isPublic === "Yes" : undefined,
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
        ...(freelancer ? [field("rate", "Starting rate", profile.rate)] : []),
        field("yearsExperience", "Years of experience", String(profile.yearsExperience), { type: "number" }),
        field("skills", "Skills (comma separated, up to 30)", profile.skills.join(", "), { full: true }),
        field("links", "Links (one per line, up to 10)", profile.links.join("\n"), { type: "textarea", full: true }),
        ...(freelancer
          ? [
              field("isPublic", "List me in the Freelancers directory", profile.isPublic ? "Yes" : "No", {
                type: "select",
                options: ["Yes", "No"],
              }),
            ]
          : []),
      ],
      note: !freelancer
        ? undefined
        : profile.isPublic
          ? `Public page: /freelancers/${profile.slug}`
          : "Your profile is hidden from search.",
    },
    { type: "spacer" },
    {
      type: "custom",
      node: createElement(ListEditor<Experience>, {
        name: "experience",
        title: "Experience",
        noun: "role",
        items: profile.experience,
        max: 20,
        saveLabel: "Save experience",
        savedMessage: "Experience saved",
        onSaved: ctx.reload,
        fields: [
          { key: "role", label: "Role", placeholder: "Product designer" },
          { key: "org", label: "Company or team" },
          { key: "when", label: "When", placeholder: "2022 – now" },
        ],
      }),
    },
  ]
  if (!freelancer) return blocks
  return [
    ...blocks,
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

export const profileView = (title: string, freelancer: boolean) =>
  live({
    load: () => api.profiles.mine(),
    build: (profile: MyProfileView, ctx) => profileBlocks(profile, ctx, title, freelancer),
  })
