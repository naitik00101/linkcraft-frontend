import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Loader } from "@/components/ui/loader"

/** Maps to the theme's `.btn` classes. Use on <button> or on next/link <Link>. */
const buttonVariants = cva("btn", {
  variants: {
    variant: {
      default: "",
      light: "l",
      ghost: "g",
      brand: "o",
    },
    size: {
      default: "",
      sm: "sm",
      lg: "r",
    },
    block: {
      true: "w-full",
    },
  },
  defaultVariants: { variant: "default", size: "default" },
})

type ClickHandler = (event: React.MouseEvent<HTMLButtonElement>) => unknown

export function useLockedClick(onClick?: ClickHandler): {
  busy: boolean
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
} {
  const running = React.useRef(false)
  const mounted = React.useRef(true)
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const handle = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (running.current) {
      event.preventDefault()
      return
    }
    const result = onClick?.(event)
    if (!(result instanceof Promise)) return
    running.current = true
    setBusy(true)
    result
      .catch(() => undefined)
      .finally(() => {
        running.current = false
        if (mounted.current) setBusy(false)
      })
  }

  return { busy, onClick: handle }
}

interface ButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">,
    VariantProps<typeof buttonVariants> {
  onClick?: ClickHandler
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, type = "button", onClick, disabled, loading, children, ...props }, ref) => {
    const locked = useLockedClick(onClick)
    const busy = loading || locked.busy
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, block }), className)}
        disabled={disabled || busy}
        aria-busy={busy || undefined}
        onClick={locked.onClick}
        {...props}
      >
        {busy && <Loader variant="inline" label="Working" />}
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
