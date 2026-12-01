import {services, type ServiceId} from "@/lib/offer/services"
import {tracks} from "@/lib/offer/tracks"

/** dont-shit-in-my-eyes 4.4 «we render table of content at the top, which only includes first two levels of depth and only headers»:
 * the page is three screens long, so it opens with its headers, each one click to its place. */
const rows: {head: string; href: string; items: {label: string; href: string}[]}[] = [
  ...(["build", "learn"] as const).map((id) => ({
    head: tracks.find((t) => t.id === id)?.label ?? id,
    href: `#${id}`,
    items: (id === "build" ? ["agent-setup", "turnkey", "site"] : ["consulting", "companion", "workshop"]).map((sid) => {
      const s = services.find((x) => x.id === (sid as ServiceId))
      return {label: s?.title ?? sid, href: `#${sid}`}
    }),
  })),
  {head: "Process", href: "#how", items: []},
  {head: "Objections", href: "#doubts", items: []},
]

const link = "rounded-sm text-muted-foreground transition-colors duration-150 hover:text-primary"

export function ServicesContents() {
  return (
    <nav aria-label="On this page" className="mt-4 grid gap-2 text-[13px] sm:gap-1.5 sm:text-sm md:mt-5">
      {rows.slice(0, 2).map((r) => (
        <p key={r.href} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <a href={r.href} data-tip={`Jump to «${r.head}»`} className="basis-full font-medium text-foreground/85 transition-colors duration-150 hover:text-primary sm:basis-auto">
            {r.head}
          </a>
          <span className="hidden text-foreground/25 sm:inline" aria-hidden>›</span>
          {r.items.map((it, i) => (
            <span key={it.href} className="inline-flex items-baseline gap-2">
              <a href={it.href} data-tip={`Jump to «${it.label}»: price and its button`} className={link}>
                {it.label}
              </a>
              {i < r.items.length - 1 ? <span className="text-foreground/25" aria-hidden>·</span> : null}
            </span>
          ))}
        </p>
      ))}
      <p className="flex gap-2">
        {rows.slice(2).map((r, i) => (
          <span key={r.href} className="inline-flex items-baseline gap-2">
            <a href={r.href} data-tip={`Jump to «${r.head}»`} className="font-medium text-foreground/85 transition-colors duration-150 hover:text-primary">
              {r.head}
            </a>
            {i === 0 ? <span className="text-foreground/25" aria-hidden>·</span> : null}
          </span>
        ))}
      </p>
    </nav>
  )
}
