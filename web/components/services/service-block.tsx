import Link from "next/link"
import {cases, shortTitle} from "@/lib/offer/cases"
import type {Service} from "@/lib/offer/services"

/** Up to 5 case chips show whole; more → 4 and «+N more», the rest one click away on /work, filtered. */
const chipsShown = (n: number) => (n <= 5 ? n : 4)

/** One service: price, what you get, the real cases behind it, its next step. */
export function ServiceBlock({service: s}: {service: Service}) {
  const behind = cases.filter((c) => c.services.includes(s.id))
  const shown = chipsShown(behind.length)
  return (
    <article id={s.id} className="grid scroll-mt-24 gap-6 border-b border-border py-12 md:grid-cols-[16rem_1fr] md:gap-12">
      <div>
        <h3 className="text-2xl font-semibold text-foreground">{s.title}</h3>
        <p className="mt-2 text-lg text-primary">{s.price}</p>
        {s.action.external ? (
          <a href={s.action.href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex h-11 items-center rounded-lg border border-border px-5 text-sm font-medium text-foreground hover:border-primary hover:text-primary">
            {s.action.label} ↗
          </a>
        ) : (
          <Link href={s.action.href} className="mt-5 inline-flex h-11 items-center rounded-lg bg-primary/15 px-5 text-sm font-medium text-primary hover:bg-primary hover:text-primary-foreground">
            {s.action.label}
          </Link>
        )}
      </div>
      <div>
        <p className="text-lg leading-relaxed text-foreground/90">{s.line}</p>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          {s.get.map((g) => (
            <li key={g} className="flex gap-3">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden />
              {g}
            </li>
          ))}
        </ul>
        {behind.length > 0 ? (
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Cases · {behind.length}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {behind.slice(0, shown).map((c) => (
                <li key={c.id}>
                  <Link href={`/work/${c.id}`} title={c.outcome ? `${c.title} · ${c.outcome}` : c.title} className="inline-flex min-h-9 items-center rounded-full border border-border px-3 text-sm text-foreground/80 hover:border-primary hover:text-primary">
                    {shortTitle(c)}
                  </Link>
                </li>
              ))}
              {behind.length > shown ? (
                <li>
                  <Link href={`/work?service=${s.id}`} className="inline-flex min-h-9 items-center px-2 text-sm text-primary hover:underline">
                    +{behind.length - shown} more →
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  )
}
