import Link from "next/link"
import {SocialIcons} from "./brand-icons"
import {copy} from "@/lib/i18n"
import {DEMOS} from "@/components/demoscene/catalog"

const tip = copy.en.navTip
const inside = [
  {label: "Services", href: "/services", tip: tip.services},
  {label: "Cases", href: "/work", tip: tip.work},
  {label: "Contact", href: "/contact", tip: tip.contact},
  {label: "About", href: "/about", tip: tip.about},
  {label: "Art", href: "/art", tip: tip.art},
  {label: "Blog", href: "/blog", tip: tip.blog},
  {label: "Demoscene lab", href: "/lab", tip: `${DEMOS.length} realtime backgrounds for this site, each a different technique`},
]

const elsewhere = [
  {label: "Constellations", href: "https://constellations.calmmage.com/", tip: "Interactive constellation visualizations"},
  {label: "Games", href: "https://games.calmmage.com/cg/", tip: "28 small games: no streaks, no badges, no ads"},
]

/** Footer with every page and the outside links that used to sit on the home grid. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 text-sm md:grid-cols-3 md:px-6">
        <div>
          <p className="w-max font-medium text-foreground" data-tip="I work quickly and to the point. No fluff.">Petr Lavrov</p>
          <SocialIcons className="mt-2" />
        </div>
        <nav aria-label="Pages" className="grid grid-cols-2 content-start gap-x-4 gap-y-0.5">
          {inside.map((l) => (
            <Link key={l.href} href={l.href} data-tip={l.tip} className="py-1 text-muted-foreground hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Elsewhere" className="grid grid-cols-2 content-start gap-x-4 gap-y-0.5">
          {elsewhere.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" data-tip={l.tip} className="py-1 text-muted-foreground hover:text-primary">
              {l.label} ↗
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
