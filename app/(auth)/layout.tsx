import Link from "next/link"

import { Logo } from "@/components/site-header"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="auth">
      <div className="box">
        <Logo />
        {children}
      </div>
    </div>
  )
}
