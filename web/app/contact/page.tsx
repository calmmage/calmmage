import type {Metadata} from "next"
import {Coffee, Mail, MessagesSquare} from "lucide-react"
import {Cue} from "@/components/cue"
import {TelegramLogo} from "@/components/brand-icons"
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
  {title: "Paid consultation", price: "500 CHF / hour", href: booking.consultation, note: "LLM, automation, productivity. Software engineering, maths, physics.", Icon: MessagesSquare},
  {title: "Casual chat", price: "free", href: booking.casual, note: "General discussion and friendly chatter, limited slots.", Icon: Coffee},
]

/** Where the visitor came from (a case, a lab piece) becomes the first line of the task and picks the step. */
function fromParams(p: {step?: string; case?: string; demo?: string; task?: string}): {step?: string; task: string} {
  const c = p.case ? caseById(p.case) : undefined
  if (c) return {step: p.step ?? stepOf(c), task: caseAsk(c)}
  const d = p.demo ? demoBySlug(p.demo) : undefined
  if (d) return {step: p.step ?? "site", task: `A site with a realtime background like «${d.title}» (calmmage.com/lab/${d.slug}): `}
  return {step: p.step, task: (p.task ?? "").slice(0, 2000)}
}

export default function ContactPage({searchParams}: {searchParams: {step?: string; case?: string; demo?: string; task?: string}}) {
  const from = fromParams(searchParams)
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-24 md:px-6 md:pt-28 lg:grid-cols-[1fr_18rem] lg:gap-14">
        <section>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Contact</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            <Cue text="Professional work is paid by default. I also choose projects and people I want to give my time to." bold={["paid by default"]} />
          </p>
          <div className="mt-6">
            <TaskForm key={`${from.step}-${from.task}`} initialStep={from.step} initialTask={from.task} />
          </div>
        </section>

        <aside className="space-y-5 lg:pt-2">
          <h2 className="text-base font-semibold text-foreground">Calls</h2>
          <ul className="-mt-2 space-y-2">
            {calls.map((c) => (
              <li key={c.title}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-md border border-border px-3 py-2.5 transition-colors duration-100 hover:border-primary"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <c.Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {c.title} ↗
                    </span>
                    <span className={c.price === "free" ? "text-sm font-semibold text-emerald-300" : "text-sm font-semibold text-foreground"}>{c.price}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{c.note}</span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="space-y-1.5 text-sm">
            <li>
              <a href={`mailto:${booking.email}`} title="Email" className="inline-flex items-center gap-2 text-primary hover:underline">
                <Mail className="h-4 w-4" aria-label="Email" />
                {booking.email}
              </a>
            </li>
            <li>
              <a href={telegramDraft(`${hello} `)} target="_blank" rel="noopener noreferrer" title="Write in Telegram" className="inline-flex items-center gap-2 text-primary hover:underline">
                <TelegramLogo />
                @petr_lavrov ↗
              </a>
            </li>
            <li>
              <a href={booking.telegram} target="_blank" rel="noopener noreferrer" title="Telegram channel" className="inline-flex items-center gap-2 text-primary hover:underline">
                <TelegramLogo className="opacity-60" />
                What I build and use, in Russian ↗
              </a>
            </li>
          </ul>
        </aside>
      </div>
      <SiteFooter />
    </main>
  )
}
