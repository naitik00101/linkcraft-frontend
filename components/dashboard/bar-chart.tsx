/**
 * Dependency-free bar chart: heights are relative to the largest value.
 */

export function BarChart({
  values,
  labels,
}: {
  values: number[]
  labels: string[]
}) {
  const max = Math.max(...values)
  return (
    <>
      <div className="bars lg">
        {values.map((v, i) => (
          <i
            key={i}
            // 6% floor keeps tiny or zero values visible as a bar.
            style={{ height:`${Math.max(6, (v / max) * 100)}%` }}
            title={String(v)}
          />
        ))}
      </div>
      <div className="blab">
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    </>
  )
}
