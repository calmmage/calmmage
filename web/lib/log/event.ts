/**
 * actually-works 1.1 «Is there logging of our server? Is it saved somewhere? If not - add logs for everything and store them!!»
 * One visitor action = one line: when, what, whether it worked, and why not. Shared by the page and /api/log.
 * Nothing that names a person: no IP, no typed text (only its length), the referrer as a host.
 */

/** Every kind of line the site writes. A name outside this list is refused, so the log stays readable. */
export const ACTIONS = [
  "page", // a page opened: its load time, and the click that led there
  "click", // a link, button or choice pressed: its label and where it goes
  "land", // a #link landed: the place it rang, or that the place is missing
  "pick", // contact: an option picked → the mail subject it makes
  "mail", // contact: «Open the email» handed the draft to the mail app
  "telegram", // contact: «Send ↗» opened the Telegram draft
  "copy", // contact: «Copy the text» worked, or why not
  "demo", // the demoscene decided: live, or the poster and why
  "error", // a script error or a failed promise on the page
] as const

export type Action = (typeof ACTIONS)[number]

export type SiteEvent = {
  action: Action
  ok: boolean
  /** Path where it happened, with its query and #hash. */
  path: string
  /** What was clicked or decided, in a few words: «Send the task», «oneshot → Task for you · One shot · 100 CHF». */
  what?: string
  /** Where it leads: a link's href, a target id. */
  to?: string
  /** Why it failed, or what was decided on. */
  why?: string
  /** Milliseconds: page load, click-to-page. */
  ms?: number
  /** Random per browser tab, so one visit's lines read together. */
  sid: string
  /** phone | laptop, from the window width. */
  device?: string
}

/** Added by the server. */
export type StoredEvent = SiteEvent & {id: string; at: string; country?: string; from?: string; build?: string}

/** One event stays one line: a visitor's text cannot start a new line or carry terminal escapes. */
const flat = (v: string, n: number) => v.replace(/[\p{Cc}\u2028\u2029]+/gu, " ").slice(0, n)
const clip = (v: unknown, n: number) => (typeof v === "string" ? flat(v, n) : undefined)

/** The page's line → a clean event, or the reason it is refused. */
export function parseEvent(raw: unknown): SiteEvent | string {
  if (!raw || typeof raw !== "object") return "not an object"
  const r = raw as Record<string, unknown>
  if (!ACTIONS.includes(r.action as Action)) return `unknown action ${JSON.stringify(String(r.action).slice(0, 40))}`
  if (typeof r.path !== "string" || !r.path.startsWith("/")) return "path missing"
  if (typeof r.sid !== "string" || !/^[a-z0-9]{4,16}$/.test(r.sid)) return "sid missing"
  return {
    action: r.action as Action,
    ok: r.ok !== false,
    path: flat(r.path, 200),
    what: clip(r.what, 120),
    to: clip(r.to, 200),
    why: clip(r.why, 300),
    ms: typeof r.ms === "number" && Number.isFinite(r.ms) ? Math.round(r.ms) : undefined,
    sid: r.sid,
    device: r.device === "phone" || r.device === "laptop" ? r.device : undefined,
  }
}

/** One readable line, the same in Vercel's logs, the Blob store and the local copy. */
export function line(e: StoredEvent): string {
  const parts = [
    e.at,
    e.action,
    e.ok ? "ok" : "FAIL",
    e.from ? `${e.from}${e.path}` : e.path,
    e.what && `«${e.what}»`,
    e.to && `→ ${e.to}`,
    e.ms !== undefined && `${e.ms} ms`,
    e.why && `(${e.why})`,
    `[${[e.device, e.country, e.sid].filter(Boolean).join(" ")}]`,
  ]
  return parts.filter(Boolean).join(" ")
}
