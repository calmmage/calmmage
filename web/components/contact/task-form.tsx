"use client"

import {useEffect, useMemo, useState} from "react"
import {booking} from "@/lib/offer/ladder"
import {cn} from "@/lib/utils"

const choices = [
  {id: "oneshot", label: "One shot · $100"},
  {id: "multiagent", label: "Multi-agent · $1,000"},
  {id: "personal", label: "Personal attention · $10,000"},
  {id: "workshop", label: "Team workshop"},
  {id: "unsure", label: "Not sure yet"},
] as const

type ChoiceId = (typeof choices)[number]["id"]

const field =
  "w-full rounded-lg border border-border bg-card/60 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"

/** f) Write the task: pick a step, three questions, the email opens ready to send. */
export function TaskForm() {
  const [step, setStep] = useState<ChoiceId>("unsure")
  const [task, setTask] = useState("")
  const [when, setWhen] = useState("")
  const [links, setLinks] = useState("")

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("step")
    if (s && choices.some((c) => c.id === s)) setStep(s as ChoiceId)
  }, [])

  const href = useMemo(() => {
    const label = choices.find((c) => c.id === step)?.label ?? ""
    const subject = `Task for you · ${label}`
    const body = [`What I want:\n${task || "…"}`, `By when:\n${when || "…"}`, `What I have now (links, files):\n${links || "…"}`].join("\n\n")
    return `mailto:${booking.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }, [step, task, when, links])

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
        <p className="text-sm text-muted-foreground">
          Your mail app opens with this filled in, to {booking.email}. Nothing is sent until you press send.
        </p>
      </div>
    </form>
  )
}
