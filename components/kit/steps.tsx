import { cn } from "@/lib/utils"

export interface StepsProps {
  steps: string[]
  current: number
}

export function Steps({ steps, current }: StepsProps) {
  return (
    <ol className="k-steps" aria-label="Steps">
      {steps.map((step, i) => (
        <li
          key={`${i}-${step}`}
          className={cn("k-step", i === current && "k-step-on")}
          aria-current={i === current ? "step" : undefined}
        >
          <span className="k-step-num" aria-hidden="true">
            {i + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  )
}
