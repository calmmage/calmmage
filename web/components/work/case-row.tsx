import Link from "next/link"
import {restTitle, shortTitle, type Case} from "@/lib/offer/cases"
import {CaseState} from "./case-state"

export function formatMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {month: "short", year: "numeric", timeZone: "UTC"})
}

export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, "") + (url.includes("t.me/") ? new URL(url).pathname : "")
}

/** One case as a row. Full (landing, three cases): what, for whom, outcome, the live link, someone's words.
 * Compact (/work, all cases): name and outcome on top, someone's words beside; the rest is on the case page, one click away. */
export function CaseRow({c, compact = false}: {c: Case; compact?: boolean}) {
  const live = c.live ? (
    <a href={c.live} target="_blank" rel="noopener noreferrer" className="relative z-10 text-muted-foreground hover:text-primary">
      {hostOf(c.live)} ↗
    </a>
  ) : null
  return (
    <article className={`group relative grid gap-4 border-b border-border md:grid-cols-[7rem_1fr_18rem] md:gap-8 ${compact ? "py-6" : "py-8"}`}>
      <p className="font-mono text-xs text-muted-foreground md:pt-1">{formatMonth(c.date)}</p>
      <div>
        <h3 className="text-lg font-medium leading-snug text-foreground">
          <Link href={`/work/${c.id}`} className={compact ? "after:absolute after:inset-0" : undefined}>
            <span className="group-hover:text-primary">{shortTitle(c)}</span>
            {restTitle(c) ? <span className="font-normal text-muted-foreground">: {restTitle(c)}</span> : null}
            {compact ? <span className="ml-2 text-primary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>→</span> : null}
          </Link>
        </h3>
        {compact ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm leading-relaxed text-foreground/85">
            <CaseState c={c} />
            {c.outcome ? <span>{c.outcome}</span> : null}
            {live ? <span className="whitespace-nowrap">{live}</span> : null}
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">{c.for}</p>
            <CaseState c={c} className="mt-3" />
            {c.outcome ? <p className="mt-2 text-sm leading-relaxed text-foreground/85">{c.outcome}</p> : null}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href={`/work/${c.id}`} className="text-primary hover:underline">
                How it went →
              </Link>
              {live}
            </div>
          </>
        )}
      </div>
      {c.quote ? (
        <blockquote className="border-l-2 border-primary/50 pl-4 text-sm leading-relaxed">
          <p className="text-foreground/90">&quot;{c.gloss ?? c.quote}&quot;</p>
          <footer className="mt-2 text-xs text-muted-foreground">{c.by}</footer>
        </blockquote>
      ) : (
        <div className="hidden md:block" />
      )}
    </article>
  )
}
