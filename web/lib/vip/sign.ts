// Trophy links from the decoy bot (@calmmage_agent_lab_bot): ?h=<b64url(json)>.<b64url(hmac-sha256[:16])>.
// The bot signs with VIP_HMAC_SECRET; a missing or wrong signature means the visitor view.

export type Trophy = {
  name: string
  style: string
  turns: number
  cost: number // dollars
  day: string // yyyymmdd
}

function fromB64url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "=")
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

function toB64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export async function signature(secret: string, body: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign"])
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(body)))
  return toB64url(mac.slice(0, 16))
}

function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function readTrophy(h: string | undefined, secret = process.env.VIP_HMAC_SECRET): Promise<Trophy | null> {
  if (!h || !secret || h.length > 600) return null
  const [body, sig] = h.split(".")
  if (!body || !sig || !same(sig, await signature(secret, body))) return null
  try {
    const p = JSON.parse(new TextDecoder().decode(fromB64url(body)))
    if (p.v !== 1) return null
    return {
      name: String(p.n ?? "Гость").slice(0, 32),
      style: String(p.s ?? "other"),
      turns: Number(p.t) || 0,
      cost: (Number(p.c) || 0) / 100_000,
      day: String(p.d ?? ""),
    }
  } catch {
    return null
  }
}

export function money(cost: number): string {
  return cost < 0.01 ? `$${cost.toFixed(4)}` : `$${cost.toFixed(3)}`
}
