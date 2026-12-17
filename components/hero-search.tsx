"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Icons } from "@/components/icons"

/** Header search box. The query lives in the URL (?q=) so results can be shared. */
export function HeroSearch({ placeholder }: { placeholder: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  function update(value: string) {
    // Copy existing params so other filters survive; replace() avoids a history entry per keystroke.
    const next = new URLSearchParams(params.toString())
    if (value) next.set("q", value)
    else next.delete("q")
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  return (
    <form
      className="hsearch fade"
      role="search"
      // Search already runs on every keystroke, so submit must not reload the page.
      onSubmit={(e) => e.preventDefault()}
    >
      <Icons.search size={18} />
      <input
        type="search"
        placeholder={placeholder}
        aria-label="Search"
        autoComplete="off"
        defaultValue={params.get("q") ?? ""}
        onChange={(e) => update(e.target.value)}
      />
      <Button type="submit">Search</Button>
    </form>
  )
}
