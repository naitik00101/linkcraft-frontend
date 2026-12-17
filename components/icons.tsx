import * as React from "react"

import { ICON_PATHS } from "@/lib/icon-paths"

export type IconName = keyof typeof ICON_PATHS
export interface IconProps extends Omit<React.SVGProps<SVGSVGElement>, "name"> {
  size?: number
}

function createIcon(name: IconName) {
  function Icon({ size = 16, className = "ic", ...props }: IconProps) {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
        {...props}
      />
    )
  }
  Icon.displayName = `Icon(${name})`
  return Icon
}

/** `<Icons.search size={16} />`. One component per icon, same idea as taxonomy's icons map. */
export const Icons = Object.fromEntries(
  (Object.keys(ICON_PATHS) as IconName[]).map((n) => [n, createIcon(n)])
) as Record<IconName, ReturnType<typeof createIcon>>

/** Render an icon by name, for data-driven UI (nav configs, cards). */
export function Icon({ name, ...props }: { name: IconName } & IconProps) {
  const Cmp = Icons[name]
  return Cmp ? <Cmp {...props} /> : null
}
