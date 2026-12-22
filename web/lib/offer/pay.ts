// Petr, 22 Dec 2026: «MAKE ALL PAYMENT BUTTONS CLICKABLE -> LEADING TO ACTUAL PAYMENT FLOW!!!»
// Live Stripe Payment Links from his account, one per priced offer (the hour's is booking.consultation). The amount lives in Stripe:
// change a price here and in ladder.ts only together with a new link.
import type {Action} from "./tracks"

export type PayKey = "oneshot" | "multiagent" | "personal" | "companion" | "site500" | "site2000" | "site5000"

const links: Record<PayKey, {amount: string; href: string}> = {
  oneshot: {amount: "100 CHF", href: "https://buy.stripe.com/4gM14n2qK9zQfgV0y9a3u01"},
  multiagent: {amount: "1,000 CHF", href: "https://buy.stripe.com/14A00jghA27oecRgx7a3u03"},
  personal: {amount: "10,000 CHF", href: "https://buy.stripe.com/aFaeVd7L4cM22u94Opa3u04"},
  companion: {amount: "1,000 CHF / month", href: "https://buy.stripe.com/fZuaEX9Tc5jAecR1Cda3u05"},
  site500: {amount: "500 CHF", href: "https://buy.stripe.com/9B6bJ10iC27o5Gl3Kla3u06"},
  site2000: {amount: "2,000 CHF", href: "https://buy.stripe.com/6oU3cvc1k4fw9WB1Cda3u07"},
  site5000: {amount: "5,000 CHF", href: "https://buy.stripe.com/7sY5kD4yS8vMd8Ngx7a3u08"},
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
