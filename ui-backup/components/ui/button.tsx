import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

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

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, block, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    />
  )
)
Button.displayName = "Button"

export { Button, buttonVariants }
