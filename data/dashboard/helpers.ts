import type { ActionDef, Block } from "@/types/dashboard"

export const header = (
  title: string,
  description?: string,
  action?: ActionDef
): Block => ({ type: "header", title, description, action })
