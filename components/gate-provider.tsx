"use client"

/**
 * One shared "log in to continue" dialog that any protected action (apply, save, report) can open.
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { withNext } from "@/lib/auth/session"
import { Button, buttonVariants } from "@/components/ui/button"
import { Icons } from "@/components/icons"

interface GateContextValue {
  /** Ask the visitor to log in before a protected action (apply, save, message). */
  requireAuth: (message?: string) => void
}

const GateContext = React.createContext<GateContextValue>({
  requireAuth: () => {},
})
export const useGate = () => React.useContext(GateContext)

export function GateProvider({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const [message, setMessage] = React.useState("Log in to continue")
  const pathname = usePathname()

  const requireAuth = React.useCallback((m?: string) => {
    setMessage(m || "Log in to continue")
    const dialog = ref.current
    // showModal() throws if the dialog is already open, so guard it.
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <GateContext.Provider value={{ requireAuth }}>
      {children}
      <dialog ref={ref} aria-labelledby="gate-title">
        <form method="dialog">
          <button className="gx" aria-label="Close">
            <Icons.x size={18} />
          </button>
        </form>
        <h3 id="gate-title">{message}</h3>
        <p className="mut" style={{ margin: "8px 0 20px" }}>
          You can browse without an account. Sign in only when you apply,
          register, save or message.
        </p>
        <div className="gb">
          <Link
            className={buttonVariants({ size: "lg" })}
            href={withNext("/login", pathname)}
          >
            Log in
          </Link>
          <Link
            className={buttonVariants({ size: "lg", variant: "light" })}
            href={withNext("/signup", pathname)}
          >
            Create a free account
          </Link>
        </div>
      </dialog>
    </GateContext.Provider>
  )
}

interface GateButtonProps extends React.ComponentProps<typeof Button> {
  /** Text shown in the dialog title. */
  message: string
}

/** A button whose click opens the login prompt instead of acting. */
export function GateButton({ message, onClick, ...props }: GateButtonProps) {
  const { requireAuth } = useGate()
  return (
    <Button
      {...props}
      onClick={(e) => {
        onClick?.(e)
        requireAuth(message)
      }}
    />
  )
}

/** Inline text link that opens the login prompt. */
export function GateLink({
  message,
  children,
}: {
  message: string
  children: React.ReactNode
}) {
  const { requireAuth } = useGate()
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault()
        requireAuth(message)
      }}
    >
      {children}
    </a>
  )
}
