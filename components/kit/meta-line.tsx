export interface MetaLineProps {
  items: string[]
}

export function MetaLine({ items }: MetaLineProps) {
  const shown = items.filter(Boolean)
  if (!shown.length) return null
  return (
    <ul className="k-meta">
      {shown.map((item, i) => (
        <li key={`${i}-${item}`}>{item}</li>
      ))}
    </ul>
  )
}
