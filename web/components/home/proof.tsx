import Link from "next/link"
import {CaseRow} from "@/components/work/case-row"
import {caseById, cases, featuredCaseIds} from "@/lib/offer/cases"
import {quotes} from "@/lib/offer/quotes"

/** d) Proof on the landing: three cases and what people said; the rest one click away. */
export function Proof() {
  const featured = featuredCaseIds.map(caseById).filter((c) => c !== undefined)
  return (
    <section id="proof" className="border-t border-border/60">
      <div className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">What got built</h2>
          <Link href="/work" className="text-sm font-medium text-primary hover:underline">
            All {cases.length} cases →
          </Link>
        </div>
        <div className="mt-6 border-t border-border">
          {featured.map((c) => (
            <CaseRow key={c.id} c={c} />
          ))}
        </div>

        <h3 className="mt-20 text-xl font-semibold text-foreground">What people said</h3>
        <ul className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {quotes.slice(0, 3).map((q) => (
            <li key={q.text}>
              <blockquote className="text-base leading-relaxed text-foreground/90" title={q.gloss ? q.text : undefined}>
                &quot;{q.gloss ?? q.text}&quot;
              </blockquote>
              <p className="mt-2 text-sm text-muted-foreground">{q.by}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
