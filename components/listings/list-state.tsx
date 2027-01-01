/**
 * Error banner and 'Load more' button shared by all API-backed lists.
 */

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { Icons } from "@/components/icons"

/** Error banner shared by every API-backed list. `onRetry` re-runs the failed request. */
export function ListError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div className="errbox on" role="alert">
      <Icons.flag size={18} />
      <span>{message}</span>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}

/** "Load more" button shown under a list while the server still has further pages. */
export function LoadMore({
  loading,
  onClick,
}: {
  loading: boolean
  onClick: () => void
}) {
  return (
    <div className="load-more">
      <Button variant="light" disabled={loading} onClick={onClick}>
        {loading ? (
          <>
            <Loader variant="inline" />
            Loading
          </>
        ) : (
          "Load more"
        )}
      </Button>
    </div>
  )
}
