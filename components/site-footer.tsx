import Link from "next/link"

import { marketingConfig } from "@/config/marketing"
import { Logo } from "@/components/site-header"

export function SiteFooter() {
  return (
    <footer className="ft">
      <div className="w">
        <div className="fg">
          <div>
            <Logo />
            <p
              className="mut"
              style={{ fontSize: 14, marginTop: 14, maxWidth: 280 }}
            >
              Build what matters. Discover opportunities, show your work and
              find people to build with.
            </p>
          </div>
          {marketingConfig.footerNav.map((col) => (
            <div key={col.title}>
              <h4>{col.title}</h4>
              <ul>
                {col.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="dv" aria-hidden="true" />
        <div className="fbt">
          <span>© 2026 LinkCraft</span>
          <span>Build what matters</span>
        </div>
      </div>
    </footer>
  )
}
