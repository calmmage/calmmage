// One JSON line per VIP event in the Vercel request log (`vercel logs -p calmmage -q "[vip]"`).
// Never logs the signed link itself: name, style, turns and the verdict are enough to follow a guest.
import type {Trophy} from "./sign"

export type Verdict = "trophy" | "visitor" | "rejected"

export function verdictOf(h: string | undefined, trophy: Trophy | null): Verdict {
  return trophy ? "trophy" : h ? "rejected" : "visitor"
}

export function vipLog(event: string, verdict: Verdict, trophy: Trophy | null, extra: Record<string, unknown> = {}) {
  const who = trophy ? {name: trophy.name, style: trophy.style, turns: trophy.turns} : {}
  const why = verdict === "rejected" ? {why: process.env.VIP_HMAC_SECRET ? "bad signature" : "no VIP_HMAC_SECRET"} : {}
  console.log(`[vip] ${JSON.stringify({event, verdict, ...who, ...why, ...extra})}`)
}
