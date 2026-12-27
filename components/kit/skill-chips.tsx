export interface SkillChipsProps {
  skills: string[]
  max?: number
}

export function SkillChips({ skills, max }: SkillChipsProps) {
  if (!skills.length) return null
  const shown = max === undefined ? skills : skills.slice(0, max)
  const extra = skills.length - shown.length
  return (
    <ul className="k-skills">
      {shown.map((skill, i) => (
        <li className="k-skill" key={`${i}-${skill}`}>
          {skill}
        </li>
      ))}
      {extra > 0 && (
        <li className="k-skill k-skill-more">
          +{extra}
          <span className="sr-only"> more</span>
        </li>
      )}
    </ul>
  )
}
