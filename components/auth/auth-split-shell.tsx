import { Logo } from "@/components/site-header"
import { Icon, type IconName } from "@/components/icons"

const BENEFITS: { icon: IconName; text: string }[] = [
  { icon: "lock", text: "One login for every role you add" },
  { icon: "home", text: "Opens the role you used last" },
  { icon: "layers", text: "Switch roles without logging out" },
]

export function AuthSplitShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo />
        <div>
          <h2>Build what matters.</h2>
          <p>
            One account for discovering opportunities, showcasing your work and
            finding the people to build with.
          </p>
          <ul>
            {BENEFITS.map((b) => (
              <li key={b.text}>
                <span>
                  <Icon name={b.icon} size={18} />
                </span>
                {b.text}
              </li>
            ))}
          </ul>
        </div>
        <small>© 2026 LinkCraft</small>
      </aside>
      <div className="auth-main">
        <div className="box">
          <Logo />
          {children}
        </div>
      </div>
    </div>
  )
}
