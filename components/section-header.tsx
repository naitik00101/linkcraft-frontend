interface SectionHeaderProps {
  eyebrow: string
  title: React.ReactNode
  description?: React.ReactNode
}

export function SectionHeader({
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <>
      <span className="eb">{eyebrow}</span>
      <div className="hd">
        <h2 className="h2">{title}</h2>
        <p className="mut">{description}</p>
      </div>
    </>
  )
}
