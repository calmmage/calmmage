import Link from "next/link"
import {CaseRow} from "@/components/work/case-row"
import {caseById, cases, featuredCaseIds} from "@/lib/offer/cases"
import {quotes} from "@/lib/offer/quotes"
import {services} from "@/lib/offer/services"

/** d) Proof on the landing: three cases and what people said; the rest one click away. */
export function Proof() {
  const featured = featuredCaseIds.map(caseById).filter((c) => c !== undefined)
  return (
    <section id="proof">
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-6 md:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Cases</h2>
          <Link href="/work" className="text-sm font-medium text-primary hover:underline">
            All {cases.length} cases →
          </Link>
        </div>
        <div className="mt-4">
          {featured.map((c) => (
            <CaseRow key={c.id} c={c} />
          ))}
        </div>

        <h3 className="mt-12 text-lg font-semibold text-foreground">Reviews</h3>
        <ul className="mt-4 grid gap-6 md:grid-cols-3">
          {quotes.slice(0, 3).map((q) => (
            <li key={q.text}>
              <blockquote className="text-[15px] leading-relaxed text-foreground/90" title={q.gloss ? q.text : undefined}>
                &quot;{q.gloss ?? q.text}&quot;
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
    <Link href={`/services#${s.id}`} className="mt-1 inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline">
      {s.title} · {s.price} →
    </Link>
  )
}
