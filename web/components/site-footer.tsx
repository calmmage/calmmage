import Link from "next/link"
import {SocialIcons} from "./brand-icons"

const inside = [
  {label: "Services", href: "/services"},
  {label: "Cases", href: "/work"},
  {label: "Contact", href: "/contact"},
  {label: "About", href: "/about"},
  {label: "Art", href: "/art"},
  {label: "Blog", href: "/blog"},
  {label: "Demoscene lab", href: "/lab"},
]

const elsewhere = [
  {label: "Constellations", href: "https://constellations.calmmage.com/"},
  {label: "Games", href: "https://games.calmmage.com/cg/"},
]

/** Footer with every page and the outside links that used to sit on the home grid. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm md:grid-cols-3 md:px-6">
        <div>
          <p className="font-medium text-foreground">Petr Lavrov</p>
          <p className="mt-2 text-muted-foreground">I work quickly and to the point. No fluff.</p>
          <SocialIcons className="mt-3" />
        </div>
        <nav aria-label="Pages" className="grid grid-cols-2 content-start gap-x-4 gap-y-0.5">
          {inside.map((l) => (
            <Link key={l.href} href={l.href} className="py-1 text-muted-foreground hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Elsewhere" className="grid grid-cols-2 content-start gap-x-4 gap-y-0.5">
          {elsewhere.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="py-1 text-muted-foreground hover:text-primary">
              {l.label} ↗
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
