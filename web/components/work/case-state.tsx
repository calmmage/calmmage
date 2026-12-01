import {Timer} from "lucide-react"
import type {Case, CaseTone} from "@/lib/offer/cases"
import {cn} from "@/lib/utils"

/** Colour always comes with its word, so the state still reads in grayscale. */
const tone: Record<CaseTone, string> = {
  live: "border-emerald-400/40 text-emerald-300 [--dot:var(--color-emerald-400)]",
  done: "border-primary/40 text-primary [--dot:var(--primary)]",
  taught: "border-violet-400/40 text-violet-300 [--dot:var(--color-violet-400)]",
  negative: "border-amber-400/40 text-amber-300 [--dot:var(--color-amber-400)]",
}

/** The outcome at a glance: state, then how long it took (only when a source says so).
 *  `state={false}` when every case beside it has the same state: a mark that never differs says nothing
 *  (dont-shit-in-my-eyes 3.1, 3.2; after-build web-ea82df r3). */
export function CaseState({c, className, state = true}: {c: Case; className?: string; state?: boolean}) {
  if (!state && !c.took) return null
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs", className)}>
      {state ? (
        <span className={cn("inline-flex h-5 items-center gap-1.5 rounded-full border px-2 text-[11px] font-medium", tone[c.state.tone])}>
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--dot)]" aria-hidden />
          {c.state.label}
        </span>
      ) : null}
      {c.took ? (
        <span className="inline-flex items-center gap-1 font-mono text-muted-foreground">
          <Timer className="h-3 w-3" aria-label="took" />
          {c.took}
        </span>
      ) : null}
    </span>
  )
}
