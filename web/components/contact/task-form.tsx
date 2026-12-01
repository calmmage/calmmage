"use client"

import Link from "next/link"
import {useMemo, useState} from "react"
import {booking, extras, ladder} from "@/lib/offer/ladder"
import {services} from "@/lib/offer/services"
import {hello, telegramDraft} from "@/lib/offer/actions"
import {cn} from "@/lib/utils"

const said = (id: string) => ladder.find((x) => x.id === id)?.what ?? ""
const site = extras.find((x) => x.id === "site")!

/** Each choice and what happens after you send it, in his lines from the offer. */
const choices = [
  {id: "oneshot", label: "One shot · $100", next: said("oneshot")},
  {id: "multiagent", label: "Multi-agent · $1,000", next: said("multiagent")},
  {id: "personal", label: "Personal attention · $10,000", next: said("personal")},
  {id: "companion", label: "AI companion · $1,000 / month", next: extras.find((x) => x.id === "companion")!.what},
  {id: "site", label: "A website · from 500 CHF", next: (site.tiers ?? []).map((t) => `${t.price}: ${t.label}`).join(" · ")},
  {id: "workshop", label: "Lectures and workshops", next: services.find((x) => x.id === "workshop")!.line},
  {id: "unsure", label: "Not sure yet", next: "The offer starts from what you need, and the price from how much of me it needs."},
] as const

type ChoiceId = (typeof choices)[number]["id"]

const field =
  "w-full rounded-lg border border-border bg-card/60 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"

/** f) Write the task: pick a step (and see what it leads to), three questions, the email or a Telegram DM opens ready to send. */
export function TaskForm({initialStep, initialTask = ""}: {initialStep?: string; initialTask?: string}) {
  const known = choices.find((c) => c.id === initialStep)
  const [step, setStep] = useState<ChoiceId>(known ? known.id : "unsure")
  const [task, setTask] = useState(initialTask)
  const [when, setWhen] = useState("")
  const [links, setLinks] = useState("")

  const [copied, setCopied] = useState<"" | "ok" | "manual">("")

  const {href, plain, tg} = useMemo(() => {
    const label = choices.find((c) => c.id === step)?.label ?? ""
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
    <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend className="text-sm font-medium text-foreground">What you are after</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {choices.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={step === c.id}
              onClick={() => setStep(c.id)}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm transition-colors",
                step === c.id ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground" aria-live="polite">
          {choices.find((c) => c.id === step)?.next}
        </p>
      </fieldset>

      <label className="block">
        <span className="text-sm font-medium text-foreground">What you want</span>
        <textarea rows={4} value={task} onChange={(e) => setTask(e.target.value)} className={cn(field, "mt-2")} placeholder="A bot that…, a site for…, an agent that…" />
      </label>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-foreground">By when</span>
          <input value={when} onChange={(e) => setWhen(e.target.value)} className={cn(field, "mt-2")} placeholder="This week, by March…" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-foreground">What you have now</span>
          <input value={links} onChange={(e) => setLinks(e.target.value)} className={cn(field, "mt-2")} placeholder="Links, files, a screenshot" />
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <a href={href} className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          Open the email
        </a>
        <a
          href={tg}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-6 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Send in Telegram ↗
        </a>
        <button
          type="button"
          onClick={copy}
          title="No mail app? Copy the text and send it from anywhere."
          className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-6 font-medium text-foreground transition-colors hover:border-primary"
        >
          {copied === "ok" ? "Copied ✓" : "Copy the text"}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        Opens your mail app or Telegram, filled in. Nothing is sent until you press send.
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        <span className="text-pen">Next:</span> a call → my agents build → before the next call you get repo + url + demo video.{" "}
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
