import { cn } from "@/lib/utils"

export interface SwitchProps {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
  id?: string
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  id,
}: SwitchProps) {
  return (
    <label className={cn("k-switch", disabled && "k-switch-off")}>
      <input
        id={id}
        className="k-switch-in"
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="k-switch-track" aria-hidden="true" />
    </label>
  )
}
