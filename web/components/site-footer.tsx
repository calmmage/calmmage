import Link from "next/link"
import {SocialIcons} from "./brand-icons"
import {copy} from "@/lib/i18n"
import {DEMOS} from "@/components/demoscene/catalog"

const tip = copy.en.navTip
type FooterLink = {label: string; href: string; tip: string; out?: boolean}

/** dont-shit-in-my-eyes 4.2 «each level of the grouping is 3-5 items max»: nine links in three named groups. */
const groups: {name: string; links: FooterLink[]}[] = [
  {
    name: "Work with me",
    links: [
      {label: "Services", href: "/services", tip: tip.services},
      {label: "Cases", href: "/work", tip: tip.work},
      {label: "Contact", href: "/contact", tip: tip.contact},
    ],
  },
  {
    name: "Me",
    links: [
      {label: "About", href: "/about", tip: tip.about},
      {label: "Blog", href: "/blog", tip: tip.blog},
    ],
  },
  {
    name: "Play",
    links: [
      {label: "Art", href: "/art", tip: tip.art},
      {label: "Demoscene lab", href: "/lab", tip: `${DEMOS.length} realtime backgrounds for this site, each a different technique`},
      {label: "Constellations", href: "https://constellations.calmmage.com/", tip: "Interactive constellation visualizations", out: true},
      {label: "Games", href: "https://games.calmmage.com/cg/", tip: "28 small games: no streaks, no badges, no ads", out: true},
    ],
  },
]

const linkCls = "w-max py-1 text-muted-foreground hover:text-primary"

/** Footer with every page and the outside links that used to sit on the home grid. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl grid-cols-3 gap-x-4 gap-y-8 px-5 py-10 text-sm md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
        <div className="col-span-3 md:col-span-1">
          <p className="w-max font-medium text-foreground" data-tip="I work quickly and to the point. No fluff.">Petr Lavrov</p>
          <SocialIcons className="mt-2" />
        </div>
        {groups.map((g) => (
          <nav key={g.name} aria-label={g.name} className="flex flex-col">
            <p className="pb-1 text-xs font-medium uppercase tracking-wider text-foreground/40">{g.name}</p>
            {g.links.map((l) =>
              l.out ? (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" data-tip={l.tip} className={linkCls}>
                  {l.label} ↗
                </a>
              ) : (
                <Link key={l.href} href={l.href} data-tip={l.tip} className={linkCls}>
                  {l.label}
                </Link>
              ),
            )}
          </nav>
        ))}
      </div>
    </footer>
  )
}
