// tooltips-hover: the hover answer of every action, from the data it points at (no invented lines).
import {booking, hourPrice} from "./ladder"
import {caseById, shortTitle} from "./cases"
import {choices} from "./choices"
import {ladderRule} from "./ladder"

type Act = {href: string; external?: boolean}

export const nothingSent = "Nothing is sent until you press send."
/** His line under «Contact», now on hover of the title. */
export const policyTip = "Professional work is paid by default. I also choose projects and people I want to give my time to."

export const formTip = `Three lines: what you want, by when, what you have now. Opens filled in your mail or Telegram. ${nothingSent}`

/** «Send the task», «Start the talk», «Book the hour»…: where it goes and what is already filled in. */
export function actionTip(a: Act): string {
  const step = a.href.match(/^\/contact\?step=([\w-]+)/)?.[1]
  if (step) {
    const c = choices.find((x) => x.id === step)
    const from = caseById(a.href.match(/[?&]case=([\w-]+)/)?.[1] ?? "")
    const picked = c ? `, «${[c.title, c.price].filter(Boolean).join(" · ")}» already picked` : ""
    const written = from ? `, «Something like ${shortTitle(from)}» already written` : ""
    return `The task form${picked}${written}. ${nothingSent}`
  }
  if (a.href === "/contact") return formTip
  if (a.href === booking.consultation) return `Google Calendar: pick a slot for a paid hour, ${hourPrice}`
  if (a.href.startsWith("https://buy.stripe.com/")) return "Stripe checkout: card, Apple Pay or Google Pay"
  if (a.href === booking.casual) return "Google Calendar: a free slot to chat, limited"
  if (a.href === booking.telegram) return "Telegram channel, in Russian: AI tools I use, what I build with them"
  if (a.href === booking.dm) return "Opens a Telegram chat with me (@petr_lavrov)"
  const caseId = a.href.match(/^\/work\/([\w-]+)/)?.[1]
  const c = caseId ? caseById(caseId) : undefined
  if (c) return c.outcome ? `${c.title}\n${c.outcome}` : c.title
  if (a.href.startsWith("/services#how")) return "The three steps with pictures: call → agents build → repo + url + demo video"
  return a.external ? a.href.replace(/^https?:\/\//, "") : ""
}

/** The rule as he said it, in Russian, on hover of the English. */
export const ruleTip = ladderRule.ru
