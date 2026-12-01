import Link from "next/link"
import {ladderRule} from "@/lib/offer/ladder"
import type {Action} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"

/** Same heading and rule above every version of the offer. */
export function OfferHeading() {
  return (
    <>
      <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Work with me</h2>
      <blockquote className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground" title={ladderRule.ru}>
        «{ladderRule.en}»
      </blockquote>
    </>
  )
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
      What each service includes, with its cases →
    </Link>
  )
}
