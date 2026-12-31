import { cn } from "@/lib/utils"

export interface LoaderProps {
  label?: string
  size?: "sm" | "md" | "lg"
  variant?: "inline" | "block" | "overlay" | "page"
  className?: string
}

export function Loader({ label = "Loading", size, variant = "block", className }: LoaderProps) {
  const resolved = size ?? (variant === "inline" ? "sm" : variant === "page" ? "lg" : "md")
  const showText = variant !== "inline"
  return (
    <span
      className={cn("lc-loader", `lc-loader-${variant}`, `lc-loader-${resolved}`, className)}
      role="status"
      aria-live="polite"
    >
      {variant === "page" ? (
        <span className="lc-liquid" aria-hidden="true">
          <span className="lc-water" />
        </span>
      ) : (
        <span className="lc-ring" aria-hidden="true">
          <svg viewBox="0 0 50 50" focusable="false">
            <circle className="lc-ring-track" cx="25" cy="25" r="21" />
            <circle className="lc-ring-arc" cx="25" cy="25" r="21" />
          </svg>
          {showText && <span className="lc-ring-logo" />}
        </span>
      )}
      {showText ? <span className="lc-loader-text">{label}</span> : <span className="sr-only">{label}</span>}
    </span>
  )
}
