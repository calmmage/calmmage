"use client"

import Link from "next/link"
import {Quote} from "lucide-react"
import {Cue} from "@/components/cue"
import {ruleBold} from "@/lib/offer/cues"
import {services} from "@/lib/offer/services"
import {actionTip, ruleTip} from "@/lib/offer/tips"
import {ladderRule} from "@/lib/offer/ladder"
import type {Action} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"
import {useLook} from "../look"

/** Same heading and rule above every version of the offer. */
export function OfferHeading() {
  const look = useLook()
  return (
    <>
      {look === "next" ? (
        // next: the way to all services sits where «All 22 cases →» sits on Cases, not as a lone button under the offer
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Services</h2>
          <Link href="/services" data-tip={services.map((s) => `${s.title}: ${s.price}`).join("\n")} className="text-sm font-medium text-primary hover:underline">
            All {services.length} services →
          </Link>
        </div>
      ) : (
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Services</h2>
      )}
      <blockquote className="mt-3 flex max-w-2xl gap-3 border-l-2 border-primary/60 pl-4 text-base leading-relaxed text-foreground/75" data-tip={ruleTip}>
        <Quote className="mt-1 h-4 w-4 shrink-0 rotate-180 fill-primary/30 text-primary" aria-hidden />
        <p>
          <Cue text={ladderRule.en} bold={ruleBold} />
        </p>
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

const base = "inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors duration-100 active:scale-[0.98] md:h-9"

/** Inside links get the filled look; outside links (calendar, channel) the outlined one with ↗. */
export function ActionButton({action, strong, className}: {action: Action; strong?: boolean; className?: string}) {
  if (action.external) {
    return (
      <a
        href={action.href}
        target="_blank"
        rel="noopener noreferrer"
        data-tip={actionTip(action)}
        className={cn(base, "border border-border text-foreground hover:border-primary hover:text-primary", className)}
      >
        {action.label} ↗
      </a>
    )
  }
  return (
    <Link
      href={action.href}
      data-tip={actionTip(action)}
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
  if (useLook() === "next") return null
  return (
    <Link
      href="/services"
      data-tip={services.map((s) => `${s.title}: ${s.price}`).join("\n")}
      className="mt-6 inline-flex h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors duration-100 hover:border-primary hover:text-primary md:h-9"
    >
      All {services.length} services →
    </Link>
  )
}
