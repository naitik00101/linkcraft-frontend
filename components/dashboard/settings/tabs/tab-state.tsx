import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"

interface TabStateProps {
  error: string | null
  onRetry: () => void
}

export function TabState({ error, onRetry }: TabStateProps) {
  if (!error) {
    return <Loader />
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
