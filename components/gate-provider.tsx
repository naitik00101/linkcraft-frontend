"use client"

/**
 * One shared "log in to continue" dialog that any protected action (apply, save, report) can open.
 *
 * Used by: app/(marketing)/layout.tsx wraps every public page in GateProvider.
 * Client component: it controls a native <dialog> and reads the current URL.
 * Flow: any child calls useGate().requireAuth("Log in to apply") → dialog opens with that text
 *       → Log in / Sign up links carry ?next=<current page> so the user comes back after auth.
 * Why one dialog: a single <dialog> in the tree avoids every button mounting its own copy.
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

// Default is a no-op so a component rendered outside GateProvider (e.g. in the dashboard) does not crash.
const GateContext = React.createContext<GateContextValue>({
  requireAuth: () => {},
})
/** Hook for children: `const { requireAuth } = useGate()` then call requireAuth("message"). */
export const useGate = () => React.useContext(GateContext)

/**
 * Provides requireAuth() to the tree and renders the one login dialog.
 * @param children - the page content that may need to ask for login.
 */
export function GateProvider({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const [message, setMessage] = React.useState("Log in to continue")
  // Current page path; passed as ?next= so login/signup can send the user back here.
  const pathname = usePathname()

  // useCallback keeps the same function between renders, so consumers do not re-render needlessly.
  const requireAuth = React.useCallback((m?: string) => {
    // console.debug("[gate] requireAuth", m)
    setMessage(m || "Log in to continue")
    const dialog = ref.current
    // showModal() throws if the dialog is already open, so guard it.
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <GateContext.Provider value={{ requireAuth }}>
      {children}
      {/* Native <dialog>: showModal() gives focus trapping, Esc to close and a backdrop for free.
          aria-labelledby makes screen readers announce the message as the dialog title. */}
      <dialog ref={ref} aria-labelledby="gate-title">
        {/* method="dialog" makes the close button close the dialog without any JS. */}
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

/**
 * A button whose click opens the login prompt instead of acting.
 * Accepts every normal Button prop; any onClick passed in still runs first.
 */
export function GateButton({ message, onClick, ...props }: GateButtonProps) {
  const { requireAuth } = useGate()
  return (
    <Button
      {...props}
      onClick={(e) => {
        // Run the caller's own handler (if any) first, then open the login prompt.
        onClick?.(e)
        requireAuth(message)
      }}
    />
  )
}

/**
 * Inline text link that opens the login prompt.
 * @param message - title shown in the dialog.
 * @param children - the link text.
 */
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
        // href="#" keeps it styled and focusable as a link; preventDefault stops the jump to page top.
        e.preventDefault()
        requireAuth(message)
      }}
    >
      {children}
    </a>
  )
}
