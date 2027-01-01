import * as React from "react"

interface SettingsCardProps {
  title: string
  sub?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
}

export function SettingsCard({ title, sub, aside, children }: SettingsCardProps) {
  const id = React.useId()
  return (
    <section className="stx-card" aria-labelledby={id}>
      <div className="stx-ch">
        <div className="stx-hd">
          <h2 className="stx-cht" id={id}>
            {title}
          </h2>
          {sub && <span className="stx-sub">{sub}</span>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}
