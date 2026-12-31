"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, onWheel, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn("in", className)}
      onWheel={(e) => {
        onWheel?.(e)
        if (type === "number") e.currentTarget.blur()
      }}
      {...props}
    />
  )
)
Input.displayName = "Input"

export { Input }
