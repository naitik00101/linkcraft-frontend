"use client"

/**
 * Loads one value on mount and whenever deps change; exposes loading/error/reload. Stale responses are ignored.
 */

import * as React from "react"

import { errorMessage } from "@/lib/api/client"

interface ApiState<T> {
  data: T | null
  error: string | null
  loading: boolean
  ready: boolean
  reload: () => void
}

interface ApiInternalState<T> {
  key: string | null
  data: T | null
  error: string | null
  loading: boolean
}

const objectIds = new WeakMap<object, number>()
let nextObjectId = 1

function depToken(dep: unknown): string {
  if (dep === null) return "null"
  if (typeof dep === "object" || typeof dep === "function") {
    let id = objectIds.get(dep)
    if (id === undefined) {
      id = nextObjectId++
      objectIds.set(dep, id)
    }
    return `ref:${id}`
  }
  if (typeof dep === "number") {
    if (Number.isNaN(dep)) return "number:NaN"
    if (Object.is(dep, -0)) return "number:-0"
    return `number:${dep}`
  }
  if (typeof dep === "symbol") return `symbol:${String(dep)}`
  return `${typeof dep}:${String(dep)}`
}

function depsKey(deps: React.DependencyList): string {
  return JSON.stringify(deps.map(depToken))
}

/** Runs `load` on mount and whenever `deps` change. Stale responses are ignored. */
export function useApi<T>(
  load: (options: { signal: AbortSignal }) => Promise<T>,
  deps: React.DependencyList
): ApiState<T> {
  const currentKey = depsKey(deps)
  const loadRef = React.useRef(load)
  loadRef.current = load

  const [state, setState] = React.useState<ApiInternalState<T>>({
    key: null,
    data: null,
    error: null,
    loading: true,
  })
  const [tick, setTick] = React.useState(0)
  const reload = React.useCallback(() => setTick((n) => n + 1), [])

  React.useEffect(() => {
    let current = true
    const controller = new AbortController()
    setState((prev) => {
      if (prev.key === currentKey) {
        return prev.loading && prev.error === null
          ? prev
          : { ...prev, error: null, loading: true }
      }
      if (
        prev.key === null &&
        prev.data === null &&
        prev.error === null &&
        prev.loading === true
      ) {
        return prev
      }
      return { key: null, data: null, error: null, loading: true }
    })
    loadRef
      .current({ signal: controller.signal })
      .then((result) => {
        if (!current) return
        setState({ key: currentKey, data: result, error: null, loading: false })
      })
      .catch((e: unknown) => {
        if (!current) return
        setState((prev) => ({
          key: currentKey,
          data: prev.key === currentKey ? prev.data : null,
          error: errorMessage(e),
          loading: false,
        }))
      })
    return () => {
      current = false
      controller.abort()
    }
  }, [currentKey, tick])

  const matched = state.key === currentKey
  return {
    data: matched ? state.data : null,
    error: matched ? state.error : null,
    loading: matched ? state.loading : true,
    ready: matched,
    reload,
  }
}
