import Link from "next/link"
import {Quote} from "lucide-react"
import {Cue} from "@/components/cue"
import {Ring} from "@/components/ring"
import {ruleBold} from "@/lib/offer/cues"
import {services} from "@/lib/offer/services"
import {actionTip, ruleTip} from "@/lib/offer/tips"
import {ladderRule} from "@/lib/offer/ladder"
import type {Action} from "@/lib/offer/tracks"
import {payFor} from "@/lib/offer/pay"
import {cn} from "@/lib/utils"

/** Same heading and rule above every version of the offer. */
export function OfferHeading() {
  return (
    <>
      {/* the way to all services sits where «All 22 cases →» sits on Cases, not as a lone button under the offer */}
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Services</h2>
        <Link href="/services" data-tip={services.map((s) => `${s.title}: ${s.price}`).join("\n")} className="text-sm font-medium text-primary hover:underline">
          All {services.length} services →
        </Link>
      </div>
      {/* dont-shit-in-my-eyes «ONE LINERS»: the line that sets the price at rest, one line on a 390 px phone too (after-build r3); his whole rule (and the Russian he said) on hover */}
      <blockquote className="mt-3 flex w-fit max-w-2xl gap-2 border-l-2 border-primary/60 pl-3 text-[15px] leading-relaxed text-foreground/75 sm:gap-3 sm:pl-4 sm:text-base" data-tip={`${ladderRule.en}\n«${ruleTip}»`}>
        <Quote className="mt-1 h-4 w-4 shrink-0 rotate-180 fill-primary/30 text-primary" aria-hidden />
        <p>
          <Cue text={ruleBold[0]} bold={ruleBold} />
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

/** «Pay 100 CHF»: straight to Stripe, for every option that has a price. The hour also rings him live. */
export function PayButtons({id, className}: {id: string; className?: string}) {
  return (
    <>
      {payFor(id).map((a) => (
        <ActionButton key={a.href} action={a} className={className} />
      ))}
      {(id === "consultation" || id === "consulting") && <Ring />}
    </>
  )
}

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
