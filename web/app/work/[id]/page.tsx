import type {Metadata} from "next"
import Link from "next/link"
import {notFound} from "next/navigation"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {formatMonth, hostOf} from "@/components/work/case-row"
import {CaseState} from "@/components/work/case-state"
import {caseById, cases, shortTitle} from "@/lib/offer/cases"
import {services} from "@/lib/offer/services"
import {caseAction, caseAsk, hello, telegramDraft} from "@/lib/offer/actions"
import {TryPrompt} from "@/components/try-prompt"

export function generateStaticParams() {
  return cases.map((c) => ({id: c.id}))
}

export function generateMetadata({params}: {params: {id: string}}): Metadata {
  const c = caseById(params.id)
  return c ? {title: shortTitle(c), description: c.outcome ?? c.built} : {}
}

/** e) Proof: one case. */
export default function CasePage({params}: {params: {id: string}}) {
  const c = caseById(params.id)
  if (!c) notFound()
  const its = services.filter((s) => c.services.includes(s.id))
  // Outcome on top; the story (ask → built → hard part) underneath, read top to bottom.
  const rows = [
    {k: "For", v: c.for},
    {k: "Built", v: c.built},
    {k: "Hard part", v: c.hard},
  ].filter((r) => r.v)
  const isAsk = c.by?.endsWith("the request") ?? false
  const quoteBlock = c.quote ? (
    <blockquote className={`${isAsk ? "mt-5" : "mt-12"} border-l-2 border-primary pl-5`}>
      <p className="text-xl leading-relaxed text-foreground">{c.gloss ? `«${c.quote}»` : `"${c.quote}"`}</p>
      {c.gloss ? <p className="mt-2 text-muted-foreground">{c.gloss}</p> : null}
      <footer className="mt-3 text-sm text-muted-foreground">{c.by}</footer>
    </blockquote>
  ) : null

  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-28 md:pt-36">
        <Link href="/work" className="text-sm text-muted-foreground hover:text-primary">
          ← All cases
        </Link>
        <p className="mt-8 font-mono text-xs text-muted-foreground">{formatMonth(c.date)}</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">{c.title}</h1>

        <section aria-label="Outcome" className="mt-8 rounded-xl border border-border bg-card/40 p-5 md:p-6">
          <CaseState c={c} />
          {c.outcome ? <p className="mt-3 text-lg font-medium leading-relaxed text-foreground">{c.outcome}</p> : null}
          {c.live ? (
            <a href={c.live} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 flex-wrap items-center justify-center gap-x-1 rounded-lg border border-border px-5 py-2 text-sm font-medium text-foreground hover:border-primary hover:text-primary">
              Open <span className="whitespace-nowrap">{hostOf(c.live)} ↗</span>
            </a>
          ) : null}
        </section>

        {c.shot && c.live ? (
          <figure className="mt-10">
            <a href={c.live} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl border border-border transition-colors hover:border-primary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/work/${c.id}.jpg`} alt={`${hostOf(c.live)}, as it looks live`} width={1280} height={800} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
            </a>
            <figcaption className="mt-2 text-xs text-muted-foreground">{hostOf(c.live)}, live on 1 Dec 2026</figcaption>
          </figure>
        ) : null}

        <h2 className="mt-12 text-sm font-medium uppercase tracking-wider text-muted-foreground">How it went</h2>
        {isAsk ? quoteBlock : null}
        <dl className="mt-5 space-y-6">
          {rows.map((r) => (
            <div key={r.k} className="grid gap-1 md:grid-cols-[8rem_1fr] md:gap-6">
              <dt className="text-sm text-muted-foreground">{r.k}</dt>
              <dd className="leading-relaxed text-foreground/90">{r.v}</dd>
            </div>
          ))}
        </dl>

        {isAsk ? null : quoteBlock}

        <CaseNext c={c} />

        <p className="mt-10 text-sm text-muted-foreground">
          Service:{" "}
          {its.map((s, i) => (
            <span key={s.id}>
              {i > 0 ? " · " : null}
              <Link href={`/services#${s.id}`} className="text-primary hover:underline">
                {s.title}
              </Link>{" "}
              <span className="text-foreground/80">{s.price}</span>
            </span>
          ))}
        </p>
      </article>
      <SiteFooter />
    </main>
  )
}

const filled = "inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90"
const outline = "inline-flex h-12 items-center justify-center rounded-lg border border-border px-6 font-medium text-foreground hover:border-primary hover:text-primary"

/** After the story: the one next step this case leads to (its service, the case carried along), the same in Telegram,
 * and for open-source cases the free route: a setup prompt for your own agent. */
function CaseNext({c}: {c: NonNullable<ReturnType<typeof caseById>>}) {
  const next = caseAction(c)
  return (
    <div className="mt-12">
      <div className="flex flex-col gap-3 sm:flex-row">
        {next.external ? (
          <a href={next.href} target="_blank" rel="noopener noreferrer" className={filled}>
            {next.label} ↗
          </a>
        ) : (
          <Link href={next.href} className={filled}>
            {next.label}
          </Link>
        )}
        <a href={telegramDraft(`${hello} ${caseAsk(c)}`)} target="_blank" rel="noopener noreferrer" className={outline}>
          Write in Telegram ↗
        </a>
      </div>
      {c.repo ? (
        <div className="mt-6 text-sm text-muted-foreground">
          <TryPrompt repo={c.repo} summary="Free: set it up yourself with your agent" />
        </div>
      ) : null}
    </div>
  )
}
