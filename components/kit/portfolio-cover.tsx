import Image from "next/image"

import { cn } from "@/lib/utils"

import { hashOf } from "./tone"

export interface PortfolioCoverProps {
  title: string
  image?: string
  className?: string
}

export function PortfolioCover({
  title,
  image,
  className,
}: PortfolioCoverProps) {
  const tint = `k-cover-${(hashOf(title) % 6) + 1}`
  if (image?.startsWith("https://")) {
    return (
      <span className={cn("k-cover", tint, className)}>
        <Image
          src={image}
          alt={title}
          fill
          unoptimized
          loading="lazy"
          referrerPolicy="no-referrer"
          className="k-cover-img"
        />
      </span>
    )
  }
  return (
    <span
      className={cn("k-cover k-cover-gen", tint, className)}
      role="img"
      aria-label={title}
    >
      <span className="k-cover-text">{title}</span>
    </span>
  )
}
