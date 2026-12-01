import Link from "next/link"
import {Smartphone} from "lucide-react"
import {Cue} from "@/components/cue"
import {outcomeBold} from "@/lib/offer/cues"
import {restTitle, shortTitle, type Case} from "@/lib/offer/cases"
import {CaseState} from "./case-state"

export function formatMonth(ym: string): string {
  const [y, m] = ym.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {month: "short", year: "numeric", timeZone: "UTC"})
}

export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, "") + (url.includes("t.me/") ? new URL(url).pathname : "")
}

/** The full title and who it was for: what the one-line row leaves to the tooltip. */
export const caseTip = (c: Case) =>
  `${c.title}\nFor: ${c.for}${c.outcome ? `\n${c.outcome}` : ""}${c.quote ? `\n«${c.gloss ?? c.quote}»` : ""}`

/** One case on the landing (design-code: one line per item, extras on hover).
 * Line 1: the name and the rest of the title, cut to one line. Line 2: state · how long · outcome · live link.
 * Someone's words beside it. The whole row opens the case. */
export function CaseRow({c, thumb}: {c: Case; thumb?: boolean}) {
  return (
    <article className="hover-row group relative -mx-3 grid gap-3 rounded-lg px-3 py-4 transition-colors duration-100 hover:bg-foreground/[0.04] md:grid-cols-[1fr_17rem] md:gap-10">
      <div className="flex min-w-0 gap-4">
        {thumb ? <Thumb c={c} /> : null}
        <div className="min-w-0">
          <h3 className="truncate text-base font-medium text-foreground" data-tip={caseTip(c)}>
            <Link href={`/work/${c.id}`} className="after:absolute after:inset-0">
              <span className="transition-colors duration-150 ease-out group-hover:text-primary">{shortTitle(c)}</span>
              {restTitle(c) ? <span className="font-normal text-muted-foreground">: {restTitle(c)}</span> : null}
            </Link>
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground/80">
            <CaseState c={c} />
            {c.outcome ? <span><Cue text={c.outcome} bold={outcomeBold} nums /></span> : null}
            {c.live ? (
              <a href={c.live} target="_blank" rel="noopener noreferrer" data-tip="The live thing, in a new tab" className="dim-until-hover relative z-10 whitespace-nowrap text-muted-foreground hover:text-primary">
                {hostOf(c.live)} ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>
      {c.quote ? (
        <blockquote className="border-l-2 border-primary/40 pl-3 text-sm leading-snug" data-tip={c.gloss ? `${c.gloss}\n«${c.quote}»` : c.quote}>
          <p className="line-clamp-2 text-foreground/85">&quot;{c.gloss ?? c.quote}&quot;</p>
          <footer className="mt-1 text-xs text-muted-foreground">{c.by}</footer>
        </blockquote>
      ) : (
        <div className="hidden md:block" />
      )}
    </article>
  )
}

/** text-visual-cues «pictures»: the live thing at a glance beside its name (laptop; phones keep the text rows). */
function Thumb({c}: {c: Case}) {
  const box = "hidden h-14 w-[5.5rem] shrink-0 overflow-hidden rounded border border-border md:block"
  if (c.shot) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/work/${c.id}.jpg`} alt="" width={88} height={56} loading="lazy" className={`${box} object-cover object-top`} />
  }
  return (
    <span className={`${box} md:flex md:flex-col md:items-center md:justify-center md:gap-0.5 bg-card/60 text-[10px] text-muted-foreground`} aria-hidden>
      <Smartphone className="h-5 w-5 text-primary" />
      iPhone app
    </span>
  )
}
