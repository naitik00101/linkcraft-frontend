import { createElement } from "react"

import { SettingsPage } from "@/components/dashboard/settings/settings-page"

import { customView } from "./common"

export const settingsView = customView((ctx) =>
  createElement(SettingsPage, { user: ctx.user })
)
