import Link from "next/link"
import {Cue} from "@/components/cue"
import {reviewBold} from "@/lib/offer/cues"
import {CaseRow} from "@/components/work/case-row"
import {caseById, cases, featuredCaseIds} from "@/lib/offer/cases"
import {quotes} from "@/lib/offer/quotes"
import {services} from "@/lib/offer/services"

/** d) Proof on the landing: three cases and what people said; the rest one click away. */
export function Proof() {
  const featured = featuredCaseIds.map(caseById).filter((c) => c !== undefined)
  return (
    <section id="proof" className="scroll-mt-16">
      {/* dont-shit-in-my-eyes 4.5 «THIN, DIM swimlines between items with item / section names as headers» */}
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-6 md:py-10">
        <div className="mb-8 h-px bg-border/50 md:mb-10" aria-hidden />
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Cases</h2>
          <Link href="/work" data-tip="All cases month by month: search, filter by service, a preview of each" className="text-sm font-medium text-primary hover:underline">
            All {cases.length} cases →
          </Link>
        </div>
        <div className="mt-4">
          {featured.map((c) => (
            <CaseRow key={c.id} c={c} thumb />
          ))}
        </div>

        <h3 id="reviews" className="mt-10 w-fit scroll-mt-20 text-lg font-semibold text-foreground">Reviews</h3>
        <ul className="mt-4 grid gap-6 md:grid-cols-3">
          {quotes.slice(0, 3).map((q) => (
            <li key={q.text} className="hover-row border-l-2 border-primary/50 pl-4">
              {/* dont-shit-in-my-eyes «Icons should be ACCENTS not PADDING»: no quote mark on every review, the line marks it;
                  the strong part at rest, the whole quote (and the original) on hover */}
              <blockquote className="w-fit text-[15px] leading-relaxed text-foreground/80" data-tip={[q.gloss ?? q.text, q.gloss ? `«${q.text}»` : ""].filter(Boolean).join("\n")}>
                &quot;<Cue text={q.short ?? q.gloss ?? q.text} bold={reviewBold} />&quot;
              </blockquote>
              <p className="mt-1.5 text-xs text-muted-foreground">{q.by}</p>
              <ServiceLink id={q.service} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Under a review: the service it speaks to, with its price, one click to it. */
function ServiceLink({id}: {id?: string}) {
  const s = services.find((x) => x.id === id)
  if (!s) return null
  return (
    <Link href={`/services#${s.id}`} data-tip={s.line} className="dim-until-hover mt-1 inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline">
      {s.title} · {s.price} →
    </Link>
  )
}
