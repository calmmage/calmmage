import Link from "next/link"
import {booking} from "@/lib/offer/ladder"
import {hello, telegramDraft} from "@/lib/offer/actions"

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
  {label: "Telegram channel", href: booking.telegram},
  {label: "GitHub", href: "https://github.com/calmmage"},
  {label: "Constellations", href: "https://constellations.calmmage.com/"},
  {label: "Games", href: "https://games.calmmage.com/cg/"},
  {label: "Instagram", href: "https://www.instagram.com/beware.life_is_awesome/"},
]

/** Footer with every page and the outside links that used to sit on the home grid. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 text-sm md:grid-cols-3">
        <div>
          <p className="font-medium text-foreground">Petr Lavrov</p>
          <p className="mt-2 text-muted-foreground">I work quickly and to the point. No fluff.</p>
          <a href={`mailto:${booking.email}`} className="mt-4 inline-block text-primary hover:underline">
            {booking.email}
          </a>
          <a href={telegramDraft(`${hello} `)} target="_blank" rel="noopener noreferrer" className="mt-2 block text-primary hover:underline">
            Write in Telegram ↗
          </a>
        </div>
        <nav aria-label="Pages" className="grid grid-cols-2 gap-2">
          {inside.map((l) => (
            <Link key={l.href} href={l.href} className="py-1 text-muted-foreground hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Elsewhere" className="grid grid-cols-2 gap-2">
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
