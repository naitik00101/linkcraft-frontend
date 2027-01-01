import { useId, type ReactNode } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

export interface PanelProps {
  title: string
  link?: { label: string; href: string }
  aside?: string
  children: ReactNode
}

export function Panel({ title, link, aside, children }: PanelProps) {
  const id = useId()
  return (
    <section className="fh-card" aria-labelledby={id}>
      <div className="fh-ch">
        <h2 className="fh-cht" id={id}>
          {title}
        </h2>
        {link && (
          <Link className="fh-cha" href={link.href}>
            {link.label}
          </Link>
        )}
        {aside && <span className="fh-aside">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

export interface LoadStateProps<T> {
  state: { data: T | null; error: string | null; loading: boolean; reload: () => void }
  label: string
  empty: ReactNode
  isEmpty: (data: T) => boolean
  children: (data: T) => ReactNode
}

export function LoadState<T>({ state, label, empty, isEmpty, children }: LoadStateProps<T>) {
  if (state.error && !state.data) {
    return (
      <div className="fh-msg fh-err" role="alert">
        <span>{state.error}</span>
        <Button size="sm" variant="light" onClick={state.reload}>
          Try again
        </Button>
      </div>
    )
  }
  if (!state.data) {
    return <Loader label={`Loading ${label}`} />
  }
  if (isEmpty(state.data)) {
    return (
      <EmptyPlaceholder className="empty-sm">
        <EmptyPlaceholder.Description>{empty}</EmptyPlaceholder.Description>
      </EmptyPlaceholder>
    )
  }
  return <>{children(state.data)}</>
}
