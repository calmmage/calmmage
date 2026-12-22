"use client"

import Link from "next/link"
import {useEffect, useMemo, useState} from "react"
import {booking} from "@/lib/offer/ladder"
import {choices, type ChoiceId} from "@/lib/offer/choices"
import {nothingSent} from "@/lib/offer/tips"
import {payFor} from "@/lib/offer/pay"
import {hello, telegramDraft} from "@/lib/offer/actions"
import {TelegramLogo} from "@/components/brand-icons"
import {Mail} from "lucide-react"
import {cn} from "@/lib/utils"
import {PayButtons} from "@/components/home/offer/shared"
import {logEvent} from "@/lib/log/client"
import {SwapLabel} from "@/components/swap-label"

/** dont-shit-in-my-eyes 4.2 «each level of the grouping is 3-5 items max»: two named groups of three, «Not sure yet» under them. */
const groups: {name: string; ids: ChoiceId[]}[] = [
  {name: "I'll build it for you", ids: ["oneshot", "multiagent", "personal"]},
  {name: "AI calls, a site, lectures", ids: ["companion", "site", "workshop"]},
]

const field =
  "w-full rounded-md border border-border bg-card/60 px-3 py-2 text-base text-foreground placeholder:text-muted-foreground/70 transition-colors duration-100 hover:border-foreground/40 focus:border-primary focus:outline-none md:text-[15px]"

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
  // actually-works 2.4 «THE BUTTON DIDN'T CHANGE»: after «Open the email» / «Send ↗» the form says what just happened
  const [sent, setSent] = useState<"" | "mail" | "tg">("")

  const {href, plain, tg, subject} = useMemo(() => {
    const subject = subjectOf(step)
    const body = [`What I want:\n${task || "…"}`, `By when:\n${when || "…"}`, `What I have now (links, files):\n${links || "…"}`].join("\n\n")
    return {
      href: `mailto:${booking.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      plain: `To: ${booking.email}\nSubject: ${subject}\n\n${body}`,
      tg: telegramDraft(`${hello}\n${subject}\n\n${body}`),
      subject,
    }
  }, [step, task, when, links])

  // what the visitor filled, never the words themselves
  const filled = () => `task ${task.trim().length} chars, by when ${when ? "yes" : "no"}, links ${links ? "yes" : "no"}`

  // actually-works 2.3 «survives a reload»: the pick goes into the address, the typed lines into this tab's storage
  useEffect(() => {
    const saved = readDraft()
    if (!saved || (initialTask && !saved.task.startsWith(initialTask))) return
    setTask(saved.task)
    setWhen(saved.when)
    setLinks(saved.links)
  }, [initialTask])
  useEffect(() => writeDraft({task, when, links}), [task, when, links])

  const pick = (id: ChoiceId) => {
    setStep(id)
    try {
      const u = new URL(window.location.href)
      u.searchParams.set("step", id)
      window.history.replaceState(window.history.state, "", u)
    } catch {}
    logEvent("pick", {what: id, why: `mail subject → ${subjectOf(id)}`})
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plain)
      setCopied("ok")
      logEvent("copy", {what: subject, why: `${plain.length} chars on the clipboard`})
    } catch (err) {
      setCopied("manual")
      logEvent("copy", {ok: false, what: subject, why: `clipboard refused: ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}; text shown to copy by hand`})
    }
  }

  return (
    <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
      {/* design-code «Type to create»: the task first, nothing between the visitor and typing */}
      <label className="block">
        <span className="text-sm font-medium text-foreground">What you want</span>
        <textarea rows={3} data-tip="Goes into the email or Telegram draft as «What I want». Your words are enough" value={task} onChange={(e) => setTask(e.target.value)} className={cn(field, "mt-1.5")} placeholder="A bot that…, a site for…, an agent that…" />
      </label>
      {/* dont-shit-in-my-eyes 5.2 «Почему у тебя вообще несколько полей для ввода?»: one field at a time; the other two of his
          three lines come in once the first one has words */}
      {task.trim() || when || links ? (
        <div className="swap-in grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-foreground">By when</span>
          <input data-tip="Goes into the draft as «By when»" value={when} onChange={(e) => setWhen(e.target.value)} className={cn(field, "mt-1.5")} placeholder="This week, by March…" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-foreground">What you have now</span>
          <input data-tip="Goes into the draft as «What I have now». Paste links; attach files in the mail itself" value={links} onChange={(e) => setLinks(e.target.value)} className={cn(field, "mt-1.5")} placeholder="Links, files, a screenshot" />
        </label>
        </div>
      ) : null}

      <fieldset>
        <legend className="text-sm font-medium text-foreground">What you are after</legend>
        <div className="mt-1.5 grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name}>
              <p className="px-2 pb-0.5 text-xs text-foreground/40">{g.name}</p>
              {g.ids.map((id) => choices.find((c) => c.id === id)).map((c) => (c ? <Choice key={c.id} c={c} on={step === c.id} pick={pick} /> : null))}
            </div>
          ))}
          <div className="sm:col-span-2 sm:w-[calc(50%-0.5rem)]">
            <Choice c={choices.find((c) => c.id === "unsure")!} on={step === "unsure"} pick={pick} />
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <a
          href={href}
          onClick={() => {
            setSent("mail")
            logEvent("mail", {what: subject, why: `draft handed to the mail app · ${filled()}`})
          }}
          data-tip={`Your mail app opens with this filled in, to ${booking.email}. ${nothingSent}`} data-tip-touch="off" className={cn(btn, "gap-2 bg-primary text-primary-foreground hover:bg-primary/85")}>
          <Mail className="h-4 w-4" aria-hidden />
          Open the email
        </a>
        <a
          href={tg}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            setSent("tg")
            logEvent("telegram", {what: subject, why: `draft opened in Telegram · ${filled()}`})
          }}
          data-tip={`Telegram opens a chat with me with this as a draft. ${nothingSent}`} data-tip-touch="off" aria-label="Send in Telegram" className={cn(outline, "gap-2")}>
          <TelegramLogo />
          Send ↗
        </a>
        {/* a tap here already acts (and says so): no tap tooltip over the next button (after-build web-ea82df r3) */}
        <button type="button" onClick={copy} data-tip="No mail app? Copy the text and send it from anywhere." data-tip-touch="off" className={outline}>
          <SwapLabel on={copied === "ok"} idle="Copy the text" done="Copied ✓" />
        </button>
      </div>
      {payFor(step).length > 0 && (
        <div className="flex flex-wrap gap-2">
          <PayButtons id={step} />
        </div>
      )}
      {sent && (
        <p role="status" className="swap-in text-sm text-foreground">
          {sent === "mail" ? "The draft went to your mail app. " : "The draft is open in Telegram, in a new tab. "}
          {copied === "ok" ? (
            <>The text is copied too: paste it anywhere if nothing opened.</>
          ) : (
            <>
              Nothing opened?{" "}
              <button type="button" onClick={copy} className="text-primary hover:underline">
                Copy the text
              </button>{" "}
              and send it to {booking.email}.
            </>
          )}
        </p>
      )}
      {/* What happens next lives under hover (dont-shit-in-my-eyes 2.1, after-build web-ea82df r3): one short link at rest. */}
      <p className="text-sm">
        <Link
          href="/services#how"
          data-tip="Next: a call → my agents build → before the next call you get repo + url + demo video. Click for the three steps with pictures."
          className="text-primary hover:underline">
          What happens next →
        </Link>
      </p>
      {copied === "manual" && (
        <textarea readOnly rows={8} value={plain} className={cn(field, "font-mono text-sm")} onFocus={(e) => e.currentTarget.select()} />
      )}
    </form>
  )
}

type Choice = (typeof choices)[number]

type Draft = {task: string; when: string; links: string}

function readDraft(): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem("cm-draft") ?? "null") as Draft | null
    return d && typeof d.task === "string" && (d.task || d.when || d.links) ? d : null
  } catch {
    return null
  }
}

function writeDraft(d: Draft) {
  try {
    if (d.task || d.when || d.links) sessionStorage.setItem("cm-draft", JSON.stringify(d))
  } catch {}
}

function subjectOf(step: ChoiceId): string {
  const c = choices.find((x) => x.id === step)
  return `Task for you · ${c ? [c.title, c.price].filter(Boolean).join(" · ") : ""}`
}

/** One option row: its dot, its name and price; what happens after it on hover. */
function Choice({c, on, pick}: {c: Choice; on: boolean; pick: (id: ChoiceId) => void}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      data-tip={c.next}
      onClick={() => pick(c.id)}
      className={cn(
        "group flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm transition-colors duration-100 md:min-h-8",
        on ? "bg-primary/12 text-foreground" : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
      )}
    >
      <span className={cn("h-3 w-3 shrink-0 rounded-full border transition-colors", on ? "border-primary bg-primary" : "border-foreground/35 group-hover:border-foreground/60")} aria-hidden />
      <span className="flex-1">{c.title}</span>
      <span className="font-mono text-xs text-muted-foreground">{c.price}</span>
    </button>
  )
}
