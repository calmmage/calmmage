// Petr, 22 Dec 2026: «MAKE ALL PAYMENT BUTTONS CLICKABLE -> LEADING TO ACTUAL PAYMENT FLOW!!!»
// Live Stripe Payment Links from his account, one per priced offer. The amount lives in Stripe:
// change a price here and in ladder.ts only together with a new link.
import type {Action} from "./tracks"

export type PayKey = "oneshot" | "consultation" | "multiagent" | "personal" | "companion" | "site500" | "site2000" | "site5000"

const links: Record<PayKey, {amount: string; href: string}> = {
  oneshot: {amount: "100 CHF", href: "@oneshot@"},
  consultation: {amount: "500 CHF", href: "@consultation@"},
  multiagent: {amount: "1,000 CHF", href: "@multiagent@"},
  personal: {amount: "10,000 CHF", href: "@personal@"},
  companion: {amount: "1,000 CHF / month", href: "@companion@"},
  site500: {amount: "500 CHF", href: "@site500@"},
  site2000: {amount: "2,000 CHF", href: "@site2000@"},
  site5000: {amount: "5,000 CHF", href: "@site5000@"},
}

const byService: Record<string, PayKey[]> = {
  "agent-setup": ["oneshot", "multiagent"],
  turnkey: ["personal"],
  site: ["site500", "site2000", "site5000"],
}

/** Every way to pay for an offer option, a contact-form step or a service; empty when it has no price. */
export function payFor(id: string): Action[] {
  const tier = id.match(/^site-([\d,]+) CHF$/)?.[1].replace(",", "")
  const keys = tier ? [`site${tier}` as PayKey] : byService[id] ?? (id in links ? [id as PayKey] : [])
  return keys.map((k) => ({label: `Pay ${links[k].amount}`, href: links[k].href, external: true}))
}
