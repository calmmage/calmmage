import Link from "next/link"
import {extras, ladder, ladderRule} from "@/lib/offer/ladder"

/** b) The product offering as one ladder: free → $10,000, each step with its own next action. */
export function Ladder() {
  return (
    <section id="offer" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-12 pt-20 md:py-28">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Work with me</h2>
      <blockquote className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground" title={ladderRule.ru}>
        «{ladderRule.en}»
      </blockquote>

      <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-5">
        {ladder.map((step, i) => (
          <li key={step.id} className="flex flex-col bg-background p-6">
            <div className="flex items-center gap-3 md:block">
              <span className="font-mono text-xs text-muted-foreground">{i}</span>
              <div className="h-1 w-16 rounded-full bg-primary/80 md:mt-3" style={{width: `${16 + i * 18}%`}} aria-hidden />
            </div>
            <p className="mt-4 text-2xl font-semibold text-foreground">{step.price}</p>
            <h3 className="mt-1 font-medium text-foreground">{step.title}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{step.what}</p>
            <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">{step.when}</p>
            {step.action.external ? (
              <a
                href={step.action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {step.action.label} ↗
              </a>
            ) : (
              <Link
                href={step.action.href}
                className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-primary/15 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                {step.action.label}
              </Link>
            )}
          </li>
        ))}
      </ol>

      <h3 className="mt-14 text-sm font-medium uppercase tracking-wider text-muted-foreground">Also</h3>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {extras.map((x) => (
          <li key={x.id} className="flex flex-col rounded-xl border border-border p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h4 className="text-lg font-medium text-foreground">{x.title}</h4>
              <p className="text-xl font-semibold text-foreground">{x.price}</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{x.what}</p>
            {x.tiers && (
              <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                {x.tiers.map((t) => (
                  <div key={t.price} className="rounded-lg bg-card/60 px-3 py-2">
                    <dt className="font-semibold text-foreground">{t.price}</dt>
                    <dd className="text-xs text-muted-foreground">{t.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Link
              href={x.action.href}
              className="mt-5 inline-flex h-11 items-center justify-center self-start rounded-lg bg-primary/15 px-5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {x.action.label}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/services"
        className="mt-8 inline-flex min-h-11 items-center rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        What each service includes, with its cases →
      </Link>
    </section>
  )
}
