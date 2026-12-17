import type {
  ActionDef,
  Block,
  DashboardRole,
  ToggleDef,
  ViewDef,
} from "@/types/dashboard"

/** Primary preview button. */
export const btn = (label: string, toast?: string): ActionDef => ({
  label,
  toast,
})
/** Secondary (light) preview button. */
export const ghost = (label: string, toast?: string): ActionDef => ({
  label,
  variant: "light",
  toast,
})

export const header = (
  title: string,
  description?: string,
  action?: ActionDef
): Block => ({ type: "header", title, description, action })
export const spacer: Block = { type: "spacer" }

/** Settings view shared by member, freelancer and company workspaces. */
export const settingsView = (extraToggles: ToggleDef[] = []): ViewDef => [
  header("Settings"),
  {
    type: "grid",
    layout: "e2",
    children: [
      {
        type: "form",
        title: "Account",
        submitLabel: "Save account",
        fields: [
          {
            name: "dn",
            label: "Display name",
            type: "text",
            value: "Your name",
          },
          {
            name: "em",
            label: "Email",
            type: "email",
            value: "you@example.com",
          },
          {
            name: "lg",
            label: "Language",
            type: "select",
            value: "English",
            options: ["English", "Hindi"],
          },
        ],
      },
      {
        type: "panel",
        title: "Privacy and notifications",
        children: [
          {
            type: "toggles",
            items: [
              {
                label: "Allow messages from anyone",
                description: "Turn off to allow connections only",
                on: true,
              },
              {
                label: "Show my profile in search",
                description: "Hidden profiles cannot be found in discovery",
                on: true,
              },
              { label: "Email me about applications and messages", on: true },
              { label: "Weekly summary", on: false },
              ...extraToggles,
            ],
          },
        ],
      },
    ],
  },
  {
    type: "grid",
    layout: "e2",
    children: [
      { type: "change-password" },
      {
        type: "panel",
        title: "Your data",
        children: [
          {
            type: "text",
            text: "Export a copy of your data, or delete your account. Deletion is permanent after a confirmation step.",
            actions: [
              ghost("Export my data"),
              ghost(
                "Delete account",
                "Deletion needs confirmation in the live product"
              ),
            ],
          },
        ],
      },
      {
        type: "panel",
        title: "Sessions",
        children: [
          {
            type: "lines",
            items: [
              { title: "This device", sub: "Active now", status: "Active" },
              {
                title: "Another browser",
                sub: "2 days ago",
                action: ghost("Sign out", "Signed out (preview)"),
              },
            ],
          },
        ],
      },
    ],
  },
]

export type ViewMap = Record<string, ViewDef>
export type RoleViews = Record<DashboardRole, ViewMap>
