import Link from "next/link"
import {restTitle, shortTitle, type Case} from "@/lib/offer/cases"

export function formatMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {month: "short", year: "numeric", timeZone: "UTC"})
}

export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, "") + (url.includes("t.me/") ? new URL(url).pathname : "")
}

/** One case as a row: what, for whom, outcome, someone's words, the live link. */
export function CaseRow({c}: {c: Case}) {
  return (
    <article className="grid gap-4 border-b border-border py-8 md:grid-cols-[7rem_1fr_18rem] md:gap-8">
      <p className="font-mono text-xs text-muted-foreground md:pt-1">{formatMonth(c.date)}</p>
      <div>
        <h3 className="text-lg font-medium leading-snug text-foreground">
          <Link href={`/work/${c.id}`} className="group">
            <span className="group-hover:text-primary">{shortTitle(c)}</span>
            {restTitle(c) ? <span className="font-normal text-muted-foreground">: {restTitle(c)}</span> : null}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{c.for}</p>
        {c.outcome ? <p className="mt-3 text-sm leading-relaxed text-foreground/85">{c.outcome}</p> : null}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href={`/work/${c.id}`} className="text-primary hover:underline">
            How it went →
          </Link>
          {c.live ? (
            <a href={c.live} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
              {hostOf(c.live)} ↗
            </a>
          ) : null}
        </div>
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
