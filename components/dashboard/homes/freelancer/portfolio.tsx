import Link from "next/link"
import type { MyProfileView } from "@linkcraft/contracts"

import { buttonVariants } from "@/components/ui/button"
import { Icon } from "@/components/icons"
import { PortfolioCover } from "@/components/kit"

import { PROJECT_LIMIT } from "./limits"

const EDIT = "/dashboard/freelancer/profile"

export function Portfolio({ projects }: { projects: MyProfileView["projects"] }) {
  const left = PROJECT_LIMIT - projects.length
  return (
    <section className="fh-section" aria-labelledby="fh-portfolio">
      <div className="fh-row">
        <h2 id="fh-portfolio">Portfolio</h2>
        <Link className={buttonVariants({ variant: "light", size: "sm" })} href={EDIT}>
          <Icon name="plus" size={15} />
          Add project
        </Link>
      </div>
      <ul className="fh-grid">
        {projects.map((project, i) => (
          <li className="fh-work" key={`${i}-${project.title}`}>
            <PortfolioCover title={project.title} image={project.image} />
            <b>{project.title}</b>
            {project.desc && <span className="fh-sub">{project.desc}</span>}
          </li>
        ))}
        {left > 0 && (
          <li>
            <Link className="fh-add" href={EDIT}>
              <Icon name="plus" size={20} />
              <b>Add a project</b>
              <span>
                {left} more {left === 1 ? "spot" : "spots"}
              </span>
            </Link>
          </li>
        )}
      </ul>
    </section>
  )
}
