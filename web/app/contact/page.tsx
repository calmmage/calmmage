import type {Metadata} from "next"
import {PageWhy} from "@/components/page-why"
import {Coffee, Mail, MessagesSquare} from "lucide-react"
import {TelegramLogo} from "@/components/brand-icons"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {TaskForm} from "@/components/contact/task-form"
import {booking, hourPrice} from "@/lib/offer/ladder"
import {caseAsk, hello, stepOf, telegramDraft} from "@/lib/offer/actions"
import {caseById} from "@/lib/offer/cases"
import {policyTip} from "@/lib/offer/tips"
import {payFor} from "@/lib/offer/pay"
import {demoBySlug} from "@/components/demoscene/catalog"

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell me your task, book a paid hour, or a casual chat.",
}

const calls = [
  {title: "Paid consultation", price: `${hourPrice} / hour`, href: payFor("consultation")[0].href, note: "LLM, automation, productivity. Software engineering, maths, physics.", Icon: MessagesSquare},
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
          {/* tooltips-hover: the line under the title is extra info → the title's tooltip */}
          <div className="flex items-center gap-3">
            <h1 className="w-max text-3xl font-semibold tracking-tight text-foreground md:text-4xl" data-tip={policyTip}>Contact</h1>
            <PageWhy page="contact" />
          </div>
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
                  data-tip={`${c.note}\n${c.price === "free" ? "" : "Pay the hour, then "}Google Calendar: pick a slot`}
                  className="lift block rounded-md border border-border px-3 py-2.5"
                >
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <c.Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                    {c.title} ↗
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    <strong className={c.price === "free" ? "font-semibold text-emerald-300" : "font-semibold text-foreground"}>{c.price}</strong>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="space-y-1.5 text-sm">
            <li>
              <a href={`mailto:${booking.email}`} data-tip="Your mail app opens a new message to me" className="inline-flex items-center gap-2 text-primary hover:underline">
                <Mail className="h-4 w-4" aria-label="Email" />
                {booking.email}
              </a>
            </li>
            <li>
              <a href={telegramDraft(`${hello} `)} target="_blank" rel="noopener noreferrer" data-tip={`Telegram opens a chat with me, «${hello}» already typed`} className="inline-flex items-center gap-2 text-primary hover:underline">
                <TelegramLogo />
                @petr_lavrov ↗
              </a>
            </li>
            <li>
              <a href={booking.telegram} target="_blank" rel="noopener noreferrer" data-tip="Telegram channel, in Russian: AI tools I use, what I build with them" className="inline-flex items-center gap-2 text-primary hover:underline">
                <TelegramLogo className="opacity-60" />
                Channel ↗
              </a>
            </li>
          </ul>
        </aside>
      </div>
      <SiteFooter />
    </main>
  )
}
