import { Button } from "@/components/ui/button"

interface TabStateProps {
  error: string | null
  onRetry: () => void
}

export function TabState({ error, onRetry }: TabStateProps) {
  if (!error) {
    return (
      <p className="mut" role="status">
        Loading…
      </p>
    )
  }
  return (
    <div className="dnote warn" role="alert">
      {error}{" "}
      <Button size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
