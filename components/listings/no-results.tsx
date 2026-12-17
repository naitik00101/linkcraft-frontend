import { Button } from "@/components/ui/button"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import type { IconName } from "@/components/icons"

interface NoResultsProps {
  icon: IconName
  title: string
  description: string
  onReset: () => void
}

export function NoResults({
  icon,
  title,
  description,
  onReset,
}: NoResultsProps) {
  return (
    <EmptyPlaceholder>
      <EmptyPlaceholder.Icon name={icon} />
      <EmptyPlaceholder.Title>{title}</EmptyPlaceholder.Title>
      <EmptyPlaceholder.Description>{description}</EmptyPlaceholder.Description>
      <Button size="lg" onClick={onReset}>
        Clear filters
      </Button>
    </EmptyPlaceholder>
  )
}
