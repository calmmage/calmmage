// actionable-signals (trajectory node 08, 1 Dec 2026): every block pairs with its action, and the action
// arrives pre-filled with the block's context, so the visitor writes less and Petr gets the right amount of it.
// Petr, 26 Nov 2026: «если есть alert … должно быть сразу действие … Для агента должен быть какой-то промпт заранее подготовлен».

import {booking} from "./ladder"
import {shortTitle} from "./cases"
import type {Case} from "./case-type"
import {services} from "./services"
import type {Action} from "./tracks"

const site = "calmmage.com"

/** Telegram DM with a draft typed in; nothing is sent until the visitor presses send. */
export function telegramDraft(text: string): string {
  return `${booking.dm}?text=${encodeURIComponent(text)}`
}

export const hello = `Hi Petr! From ${site}.`

/** His line from the calmmage/ai-quotas README («just copy this to your agent»), the repo swapped in. */
export function setupPrompt(repo: string): string {
  return `please set up ${repo} according to its instructions. Audit safety and guide me through the setup, bundle and automate everything you can as a setup wizard script, logging what it does.`
}

/** The free route on the landing: his public tool whose README carries exactly this prompt. */
export const freeTry = {name: "ai-quotas", what: "your AI subscriptions' quota on one dash", repo: "https://github.com/calmmage/ai-quotas"}

/** First line of the task when a visitor comes from a case. */
export function caseAsk(c: Case): string {
  return `Something like «${shortTitle(c)}» (${site}/work/${c.id}): `
}

/** The next step a case leads to: its first service's action, the case carried into the form. */
export function caseAction(c: Case): Action {
  const s = services.find((x) => x.id === c.services[0])!
  if (s.action.external) return {label: `${s.action.label} · ${s.price}`, href: s.action.href, external: true}
  return {label: "Start something like this", href: `${s.action.href}&case=${c.id}`}
}

/** The contact step a service leads to (its own form link), so a case opens the form on the right choice. */
export function stepOf(c: Case): string | undefined {
  const s = services.find((x) => x.id === c.services[0])
  return s?.action.href.match(/step=([a-z]+)/)?.[1]
}
