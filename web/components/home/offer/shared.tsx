import Link from "next/link"
import {services} from "@/lib/offer/services"
import {ladderRule} from "@/lib/offer/ladder"
import type {Action} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"

/** Same heading and rule above every version of the offer. */
export function OfferHeading() {
  return (
    <>
      <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Services</h2>
      <blockquote className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground" title={ladderRule.ru}>
        &quot;{ladderRule.en}&quot;
      </blockquote>
    </>
  )
}

/** ←/→ (and ↑/↓) move the choice in a tab list or radio group and focus it; Home/End jump to the ends. */
export function arrowChoice(e: React.KeyboardEvent<HTMLElement>, at: number, count: number, pick: (i: number) => void) {
  const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]
  const next = step !== undefined ? (at + step + count) % count : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : -1
  if (next < 0) return
  e.preventDefault()
  pick(next)
  const items = e.currentTarget.querySelectorAll<HTMLElement>("[role=tab],[role=radio]")
  items[next]?.focus()
}

const base = "inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors"

/** Inside links get the filled look; outside links (calendar, channel) the outlined one with ↗. */
export function ActionButton({action, strong, className}: {action: Action; strong?: boolean; className?: string}) {
  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(base, "border border-border text-foreground hover:border-primary hover:text-primary", className)}
      >
        {action.label} ↗
      </a>
    )
  }
  return (
    <Link
      href={action.href}
      className={cn(
        base,
        strong
          ? "bg-primary text-primary-foreground hover:bg-primary/90"
          : "bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    >
      {action.label}
    </Link>
  )
}

export function ServicesLink() {
  return (
    <Link
      href="/services"
      className="mt-8 inline-flex min-h-11 items-center rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
    >
      All {services.length} services →
    </Link>
  )
}
