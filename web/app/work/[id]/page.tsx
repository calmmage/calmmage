import type {Metadata} from "next"
import {Cue} from "@/components/cue"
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
import {actionTip, nothingSent} from "@/lib/offer/tips"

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
    <blockquote className={`${isAsk ? "mt-3" : "mt-8"} border-l-2 border-primary pl-4`}>
      <p className="text-lg leading-relaxed text-foreground">{c.gloss ? `«${c.quote}»` : `"${c.quote}"`}</p>
      {c.gloss ? <p className="mt-2 text-muted-foreground">{c.gloss}</p> : null}
      <footer className="mt-3 text-sm text-muted-foreground">{c.by}</footer>
    </blockquote>
  ) : null

  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <article className="mx-auto max-w-3xl px-5 pb-16 pt-20 md:px-6 md:pt-24">
        <Link href="/work" data-tip={`All ${cases.length} cases, month by month`} className="inline-flex min-h-9 items-center text-sm text-muted-foreground hover:text-primary">
          ← All cases
        </Link>
        <p className="mt-4 font-mono text-xs text-muted-foreground">{formatMonth(c.date)}</p>
        <h1 className="mt-1.5 text-2xl font-semibold leading-tight tracking-tight text-foreground md:text-3xl">{c.title}</h1>

        <section aria-label="Outcome" className="mt-5 rounded-lg border border-border bg-card/40 p-4">
          <CaseState c={c} />
          {c.outcome ? <p className="mt-2 text-base font-medium leading-relaxed text-foreground">{c.outcome}</p> : null}
          {c.live ? (
            <a href={c.live} target="_blank" rel="noopener noreferrer" data-tip="The live thing, in a new tab" className="mt-3 inline-flex min-h-11 flex-wrap items-center justify-center gap-x-1 rounded-md border border-border px-4 py-1.5 text-sm font-medium text-foreground transition-colors duration-100 hover:border-primary hover:text-primary md:min-h-9">
              Open <span className="whitespace-nowrap">{hostOf(c.live)} ↗</span>
            </a>
          ) : null}
        </section>

        {c.shot && c.live ? (
          <figure className="mt-6">
            <a href={c.live} target="_blank" rel="noopener noreferrer" data-tip={`${hostOf(c.live)}, live on 1 Dec 2026. Click: open it`} className="block overflow-hidden rounded-lg border border-border transition-colors hover:border-primary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/work/${c.id}.jpg`} alt={`${hostOf(c.live)}, as it looks live`} width={1280} height={800} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
            </a>
          </figure>
        ) : null}

        <h2 className="mt-8 text-sm font-medium uppercase tracking-wider text-muted-foreground">How it went</h2>
        {isAsk ? quoteBlock : null}
        <dl className="mt-4 space-y-3">
          {rows.map((r) => (
            <div key={r.k} className="grid gap-0.5 md:grid-cols-[7rem_1fr] md:gap-6">
              <dt className="text-sm text-muted-foreground">{r.k}</dt>
              <dd className="leading-relaxed text-foreground/90">{typeof r.v === "string" ? <Cue text={r.v} nums /> : r.v}</dd>
            </div>
          ))}
        </dl>

        {isAsk ? null : quoteBlock}

        <CaseNext c={c} />

        <p className="mt-6 text-sm text-muted-foreground">
          Service:{" "}
          {its.map((s, i) => (
            <span key={s.id}>
              {i > 0 ? " · " : null}
              <Link href={`/services#${s.id}`} data-tip={s.line} className="text-primary hover:underline">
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

const btn = "inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors duration-100 active:scale-[0.98] md:h-10"
const filled = `${btn} bg-primary text-primary-foreground hover:bg-primary/85`
const outline = `${btn} border border-border text-foreground hover:border-primary hover:text-primary`

/** After the story: the one next step this case leads to (its service, the case carried along), the same in Telegram,
 * and for open-source cases the free route: a setup prompt for your own agent. */
function CaseNext({c}: {c: NonNullable<ReturnType<typeof caseById>>}) {
  const next = caseAction(c)
  return (
    <div className="mt-8">
      <div className="flex flex-col gap-2 sm:flex-row">
        {next.external ? (
          <a href={next.href} target="_blank" rel="noopener noreferrer" data-tip={actionTip(next)} className={filled}>
            {next.label} ↗
          </a>
        ) : (
          <Link href={next.href} data-tip={actionTip(next)} className={filled}>
            {next.label}
          </Link>
        )}
        <a href={telegramDraft(`${hello} ${caseAsk(c)}`)} target="_blank" rel="noopener noreferrer" data-tip={`Telegram opens a chat with me, a line about ${shortTitle(c)} already typed. ${nothingSent}`} className={outline}>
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
