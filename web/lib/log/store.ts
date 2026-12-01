import {list, put} from "@vercel/blob"
import type {StoredEvent} from "./event"

/**
 * Where the site log is kept. Vercel's own logs always get the line (route.ts); the Blob store `calmmage-site-log`
 * keeps it for good once it is connected (BLOB_READ_WRITE_TOKEN). One small file per line; its name carries
 * the time, the action and ok/FAIL, so health is read from a listing alone.
 */

const connected = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export const storeName = () => (connected() ? "blob:calmmage-site-log" : "vercel-logs")

const day = (d: Date) => d.toISOString().slice(0, 10)

function pathOf(e: StoredEvent): string {
  const time = e.at.slice(11).replace(/[:.]/g, "-")
  return `events/${e.at.slice(0, 10)}/${time}~${e.action}~${e.ok ? "ok" : "FAIL"}~${e.id}.json`
}

/** true, or why it was not kept. */
export async function store(e: StoredEvent): Promise<true | string> {
  if (!connected()) return "no Blob store connected (BLOB_READ_WRITE_TOKEN missing)"
  try {
    await put(pathOf(e), JSON.stringify(e), {access: "private", contentType: "application/json", addRandomSuffix: false})
    return true
  } catch (err) {
    return err instanceof Error ? `${err.name}: ${err.message}` : String(err)
  }
}

export type Health = {
  ok: boolean
  store: string
  build?: string
  /** Lines in the last 24 h, and how many of them failed. */
  day?: {lines: number; failed: number; last_at?: string; last_failed?: string}
  why?: string
}

/** actually-works 1.3 «everything should be monitored through monitoring dashboards»: what the Dashboards row reads. */
export async function health(): Promise<Health> {
  const build = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)
  if (!connected()) return {ok: true, store: "vercel-logs", build, why: "lines go to Vercel's logs only; the Blob store is not connected yet"}
  try {
    const now = new Date()
    const since = now.getTime() - 24 * 3600 * 1000
    const days = [day(new Date(since)), day(now)].filter((d, i, a) => a.indexOf(d) === i)
    const names: string[] = []
    for (const d of days) {
      let cursor: string | undefined
      do {
        const page = await list({prefix: `events/${d}/`, cursor, limit: 1000})
        names.push(...page.blobs.map((b) => b.pathname))
        cursor = page.hasMore ? page.cursor : undefined
      } while (cursor)
    }
    const rows = names
      .map((n) => {
        const [, d, rest] = n.split("/")
        const [time, action, ok] = rest.split("~")
        const [h, m, s, ms] = time.split("-")
        return {at: `${d}T${h}:${m}:${s}.${ms}`, action, ok: ok === "ok"}
      })
      .filter((r) => Date.parse(r.at) >= since)
      .sort((a, b) => a.at.localeCompare(b.at))
    const failed = rows.filter((r) => !r.ok)
    return {
      ok: true,
      store: storeName(),
      build,
      day: {lines: rows.length, failed: failed.length, last_at: rows.at(-1)?.at, last_failed: failed.at(-1) && `${failed.at(-1)!.at} ${failed.at(-1)!.action}`},
    }
  } catch (err) {
    return {ok: false, store: storeName(), build, why: err instanceof Error ? err.message : String(err)}
  }
}
