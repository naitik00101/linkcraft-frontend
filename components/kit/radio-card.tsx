import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/icons"

import type { Tone } from "./tone"

export interface RadioCardProps {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  title: string
  description?: string
  note?: string
  points?: string[]
  badge?: ReactNode
  icon?: IconName
  tone?: Tone
  disabled?: boolean
}

export function RadioCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  note,
  points,
  badge,
  icon,
  tone = "blue",
  disabled,
}: RadioCardProps) {
  const id = useId()
  const described = [description && `${id}-d`, note && `${id}-n`]
    .filter(Boolean)
    .join(" ")
  return (
    <label
      className={cn(
        "k-radio",
        !icon && "k-radio-plain",
        checked && "k-radio-on",
        disabled && "k-radio-off"
      )}
    >
      <input
        className="k-radio-in"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        aria-labelledby={`${id}-t`}
        aria-describedby={described || undefined}
      />
      <span className="k-radio-head">
        {icon ? (
          <span className={cn("k-tile", `k-soft-${tone}`)} aria-hidden="true">
            <Icon name={icon} size={18} />
          </span>
        ) : (
          <span className="k-ck" aria-hidden="true" />
        )}
        <span className="k-radio-text">
          <span className="k-radio-title" id={`${id}-t`}>
            {title}
            {badge}
          </span>
          {description && (
            <span className="k-radio-desc" id={`${id}-d`}>
              {description}
            </span>
          )}
        </span>
        {icon && <span className="k-ck" aria-hidden="true" />}
      </span>
      {note && (
        <span className="k-radio-note" id={`${id}-n`}>
          {note}
        </span>
      )}
      {points && points.length > 0 && (
        <span className="k-points">
          {points.map((point, i) => (
            <span className="k-point" key={`${i}-${point}`}>
              <span className={`k-ink-${tone}`} aria-hidden="true">
                <Icon name="check" size={15} />
              </span>
              {point}
            </span>
          ))}
        </span>
      )}
    </label>
  )
}
