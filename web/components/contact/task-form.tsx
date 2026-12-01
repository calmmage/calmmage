"use client"

import Link from "next/link"
import {useMemo, useState} from "react"
import {booking, extras, ladder} from "@/lib/offer/ladder"
import {services} from "@/lib/offer/services"
import {hello, telegramDraft} from "@/lib/offer/actions"
import {TelegramLogo} from "@/components/brand-icons"
import {Mail} from "lucide-react"
import {Cue} from "@/components/cue"
import {stepBold} from "@/lib/offer/cues"
import {cn} from "@/lib/utils"

const said = (id: string) => ladder.find((x) => x.id === id)?.what ?? ""
const site = extras.find((x) => x.id === "site")!

/** Each choice and what happens after you send it, in his lines from the offer. */
const choices = [
  {id: "oneshot", title: "One shot", price: "$100", next: said("oneshot")},
  {id: "multiagent", title: "Multi-agent", price: "$1,000", next: said("multiagent")},
  {id: "personal", title: "Personal attention", price: "$10,000", next: said("personal")},
  {id: "companion", title: "AI companion", price: "$1,000 / month", next: extras.find((x) => x.id === "companion")!.what},
  {id: "site", title: "A website", price: "from 500 CHF", next: (site.tiers ?? []).map((t) => `${t.price}: ${t.label}`).join(" · ")},
  {id: "workshop", title: "Lectures and workshops", price: "per team", next: services.find((x) => x.id === "workshop")!.line},
  {id: "unsure", title: "Not sure yet", price: "", next: "The offer starts from what you need, and the price from how much of me it needs."},
] as const

type ChoiceId = (typeof choices)[number]["id"]

/** Two groups of three side by side (build it for me · the rest), «Not sure yet» under them. */
const place = [
  "sm:col-start-1 sm:row-start-1", "sm:col-start-1 sm:row-start-2", "sm:col-start-1 sm:row-start-3",
  "sm:col-start-2 sm:row-start-1", "sm:col-start-2 sm:row-start-2", "sm:col-start-2 sm:row-start-3",
  "sm:col-start-1 sm:row-start-4",
]

const field =
  "w-full rounded-md border border-border bg-card/60 px-3 py-2 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none md:text-[15px]"

const btn = "inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors duration-100 active:scale-[0.98] md:h-10"
const outline = cn(btn, "border border-border text-foreground hover:border-primary hover:text-primary")

/** f) Write the task: pick a step (and see what it leads to), three questions, the email or a Telegram DM opens ready to send. */
export function TaskForm({initialStep, initialTask = ""}: {initialStep?: string; initialTask?: string}) {
  const known = choices.find((c) => c.id === initialStep)
  const [step, setStep] = useState<ChoiceId>(known ? known.id : "unsure")
  const [task, setTask] = useState(initialTask)
  const [when, setWhen] = useState("")
  const [links, setLinks] = useState("")

  const [copied, setCopied] = useState<"" | "ok" | "manual">("")

  const {href, plain, tg} = useMemo(() => {
    const c = choices.find((x) => x.id === step)
    const label = c ? [c.title, c.price].filter(Boolean).join(" · ") : ""
    const subject = `Task for you · ${label}`
    const body = [`What I want:\n${task || "…"}`, `By when:\n${when || "…"}`, `What I have now (links, files):\n${links || "…"}`].join("\n\n")
    return {
      href: `mailto:${booking.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      plain: `To: ${booking.email}\nSubject: ${subject}\n\n${body}`,
      tg: telegramDraft(`${hello}\n${subject}\n\n${body}`),
    }
  }, [step, task, when, links])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plain)
      setCopied("ok")
    } catch {
      setCopied("manual")
    }
  }

  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      {/* design-code «Type to create»: the task first, nothing between the visitor and typing */}
      <label className="block">
        <span className="text-sm font-medium text-foreground">What you want</span>
        <textarea rows={3} value={task} onChange={(e) => setTask(e.target.value)} className={cn(field, "mt-1.5")} placeholder="A bot that…, a site for…, an agent that…" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-foreground">By when</span>
          <input value={when} onChange={(e) => setWhen(e.target.value)} className={cn(field, "mt-1.5")} placeholder="This week, by March…" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-foreground">What you have now</span>
          <input value={links} onChange={(e) => setLinks(e.target.value)} className={cn(field, "mt-1.5")} placeholder="Links, files, a screenshot" />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-foreground">What you are after</legend>
        {/* option rows, not chips: two groups of three, then «Not sure yet» */}
        <div className="mt-1.5 grid gap-x-4 sm:grid-cols-2">
          {choices.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={step === c.id}
              onClick={() => setStep(c.id)}
              className={cn(
                "group flex min-h-10 items-center gap-2.5 rounded-md px-2 text-left text-sm transition-colors duration-100 md:min-h-8",
                place[i],
                step === c.id ? "bg-primary/12 text-foreground" : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
              )}
            >
              <span className={cn("h-3 w-3 shrink-0 rounded-full border transition-colors", step === c.id ? "border-primary bg-primary" : "border-foreground/35 group-hover:border-foreground/60")} aria-hidden />
              <span className="flex-1">{c.title}</span>
              <span className="font-mono text-xs text-muted-foreground">{c.price}</span>
            </button>
          ))}
        </div>
        <p className="mt-1.5 max-w-xl px-2 text-sm leading-relaxed text-muted-foreground" aria-live="polite">
          <Cue text={choices.find((c) => c.id === step)?.next ?? ""} bold={stepBold[step as keyof typeof stepBold]} />
        </p>
      </fieldset>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <a href={href} className={cn(btn, "gap-2 bg-primary text-primary-foreground hover:bg-primary/85")}>
          <Mail className="h-4 w-4" aria-hidden />
          Open the email
        </a>
        <a href={tg} target="_blank" rel="noopener noreferrer" title="Send in Telegram" className={cn(outline, "gap-2")}>
          <TelegramLogo />
          Send ↗
        </a>
        <button type="button" onClick={copy} title="No mail app? Copy the text and send it from anywhere." className={outline}>
          {copied === "ok" ? "Copied ✓" : "Copy the text"}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        Opens your mail app or Telegram, filled in. <strong className="font-semibold text-foreground">Nothing is sent until you press send.</strong>
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        <span className="text-pen">Next:</span> a call → my agents build → before the next call you get <strong className="font-semibold text-foreground">repo + url + demo video</strong>.{" "}
        <Link href="/services#how" className="text-primary hover:underline">
          How it goes →
        </Link>
      </p>
      {copied === "manual" && (
        <textarea readOnly rows={8} value={plain} className={cn(field, "font-mono text-sm")} onFocus={(e) => e.currentTarget.select()} />
      )}
    </form>
  )
}
