import type {Metadata} from "next"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {TaskForm} from "@/components/contact/task-form"
import {booking} from "@/lib/offer/ladder"
import {caseAsk, hello, stepOf, telegramDraft} from "@/lib/offer/actions"
import {caseById} from "@/lib/offer/cases"
import {demoBySlug} from "@/components/demoscene/catalog"

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell me your task, book a paid hour, or a casual chat.",
}

const calls = [
  {title: "Paid consultation", price: "500 CHF / hour", href: booking.consultation, note: "LLM, automation, productivity. Software engineering, maths, physics."},
  {title: "Casual chat", price: "free", href: booking.casual, note: "General discussion and friendly chatter, limited slots."},
]

/** Where the visitor came from (a case, a lab piece) becomes the first line of the task and picks the step. */
function fromParams(p: {step?: string; case?: string; demo?: string}): {step?: string; task: string} {
  const c = p.case ? caseById(p.case) : undefined
  if (c) return {step: p.step ?? stepOf(c), task: caseAsk(c)}
  const d = p.demo ? demoBySlug(p.demo) : undefined
  if (d) return {step: p.step ?? "site", task: `A site with a realtime background like «${d.title}» (calmmage.com/lab/${d.slug}): `}
  return {step: p.step, task: ""}
}

export default function ContactPage({searchParams}: {searchParams: {step?: string; case?: string; demo?: string}}) {
  const from = fromParams(searchParams)
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto grid max-w-6xl gap-16 px-6 pb-24 pt-28 md:pt-36 lg:grid-cols-[1fr_20rem]">
        <section>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">Contact</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Professional work is paid by default. I also choose projects and people I want to give my time to.
          </p>
          <div className="mt-10">
            <TaskForm key={`${from.step}-${from.task}`} initialStep={from.step} initialTask={from.task} />
          </div>
        </section>

        <aside className="space-y-8 lg:pt-3">
          <h2 className="text-lg font-semibold text-foreground">Calls</h2>
          <ul className="space-y-3">
            {calls.map((c) => (
              <li key={c.title}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg border border-border p-4 transition-colors hover:border-primary"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-foreground">{c.title} ↗</span>
                    <span className="text-sm text-muted-foreground">{c.price}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{c.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="text-sm leading-relaxed text-muted-foreground">
            <p>
              Email:{" "}
              <a href={`mailto:${booking.email}`} className="text-primary hover:underline">
                {booking.email}
              </a>
            </p>
            <p className="mt-2">
              Telegram:{" "}
              <a href={telegramDraft(`${hello} `)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                @petr_lavrov ↗
              </a>
            </p>
            <p className="mt-2">
              What I build and use, in Russian:{" "}
              <a href={booking.telegram} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                t.me/petrlavrov ↗
              </a>
            </p>
          </div>
        </aside>
      </div>
      <SiteFooter />
    </main>
  )
}
