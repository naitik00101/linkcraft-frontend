"use client"

import { useSyncExternalStore } from "react"

type Listener = () => void
let message: string | null = null
const listeners = new Set<Listener>()
let timer: ReturnType<typeof setTimeout> | undefined

function emit(next: string | null) {
  message = next
  listeners.forEach((l) => l())
}

/** Show a short message at the bottom of the screen. Call from anywhere on the client. */
export function toast(text: string, ms = 2200) {
  emit(text)
  clearTimeout(timer)
  timer = setTimeout(() => emit(null), ms)
}

export function useToastMessage() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => message,
    () => null
  )
}
