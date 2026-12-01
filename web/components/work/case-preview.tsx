import Link from "next/link"
import {Cue} from "@/components/cue"
import {outcomeBold} from "@/lib/offer/cues"
import {restTitle, shortTitle, type Case} from "@/lib/offer/cases"
import {CaseState} from "./case-state"
import {hostOf} from "./case-row"

/** Right pane of /work (design-code «List left, preview right»): the case the pointer or ↑↓ is on, whole, without leaving the list. */
export function CasePreview({c}: {c: Case}) {
  return (
    <article className="swap-in rounded-lg border border-border bg-card/40 p-4" aria-live="polite">
      <h2 className="text-base font-medium leading-snug text-foreground">
        {shortTitle(c)}
        {restTitle(c) ? <span className="font-normal text-muted-foreground">: {restTitle(c)}</span> : null}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">For: {c.for}</p>
      <CaseState c={c} className="mt-2.5" />
      {c.outcome ? <p className="mt-2 text-sm leading-relaxed text-foreground/90"><Cue text={c.outcome} bold={outcomeBold} nums /></p> : null}
      {c.shot ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/work/${c.id}.jpg`} alt={`${shortTitle(c)}, as it looks live`} width={1280} height={800} className="mt-3 aspect-[16/10] w-full rounded-md border border-border object-cover object-top" />
      ) : null}
      {c.quote ? (
        <blockquote className="mt-3 border-l-2 border-primary/40 pl-3 text-sm leading-snug" data-tip={c.gloss ? c.quote : undefined}>
          <p className="text-foreground/85">&quot;{c.gloss ?? c.quote}&quot;</p>
          <footer className="mt-1 text-xs text-muted-foreground">{c.by}</footer>
        </blockquote>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link href={`/work/${c.id}`} data-tip="The whole case: the request, what got built, the hard part" className="inline-flex h-9 items-center rounded-md bg-primary px-4 font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85">
          How it went →
        </Link>
        {c.live ? (
          <a href={c.live} target="_blank" rel="noopener noreferrer" data-tip="The live thing, in a new tab" className="text-muted-foreground hover:text-primary">
            {hostOf(c.live)} ↗
          </a>
        ) : null}
      </div>
    </article>
  )
}
