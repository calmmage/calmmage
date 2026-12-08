import {NextRequest, NextResponse} from "next/server"
import {line, parseEvent, type StoredEvent} from "@/lib/log/event"
import {health, store, storeName} from "@/lib/log/store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Only this site's pages write here (and a local dev server). */
const ALLOWED = /^https:\/\/(www\.)?calmmage\.com$|^https:\/\/calmmage-[a-z0-9-]+\.vercel\.app$|^http:\/\/localhost(:\d+)?$/
/** The platform and its blog write here too, so its clicks land in the same kept log and dashboard row; their lines carry the host. */
const PLATFORM_ORIGINS = new Set(["https://platform.calmmage.com", "https://blog.platform.calmmage.com", "https://blog.calmmage.com"])

/**
 * actually-works 1.1 «add logs for everything and store them» · 1.2 «ADD LOGS SO THAT NEXT TIME WE HAVE FULL CLARITY»:
 * POST one visitor action → one `site-event` line in Vercel's logs and one file in the Blob store.
 * A refused line is logged too, with why. GET → how the log is doing (counts only, nothing about visitors).
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin") ?? ""
  if (origin && !ALLOWED.test(origin) && !PLATFORM_ORIGINS.has(origin)) return refuse(`origin ${origin}`, 403)
  const declared = Number(req.headers.get("content-length") ?? 0)
  if (declared > 4000) return refuse(`${declared} bytes declared`, 413)
  const text = await req.text()
  if (text.length > 4000) return refuse(`${text.length} bytes`, 413)
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return refuse("not JSON", 400)
  }
  const parsed = parseEvent(raw)
  if (typeof parsed === "string") return refuse(parsed, 400)

  const now = new Date()
  const event: StoredEvent = {
    ...parsed,
    id: `${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    at: now.toISOString(),
    country: req.headers.get("x-vercel-ip-country") ?? undefined,
    build: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7),
    from: PLATFORM_ORIGINS.has(origin) ? new URL(origin).host : undefined,
  }
  console.log(`site-event ${line(event)} ${JSON.stringify(event)}`)
  const kept = await store(event)
  // not connected yet = GET /api/log says so once; a connected store that fails is an error on its line
  if (kept !== true && process.env.BLOB_READ_WRITE_TOKEN) console.error(`site-log store failed: ${kept} · event ${event.id}`)
  return NextResponse.json({ok: true, id: event.id, store: kept === true ? storeName() : "vercel-logs"}, {status: 202})
}

export async function GET() {
  const h = await health()
  return NextResponse.json(h, {headers: {"cache-control": "public, s-maxage=30, stale-while-revalidate=60"}})
}

function refuse(why: string, status: number) {
  console.warn(`site-event refused ${status}: ${why}`)
  return NextResponse.json({ok: false, why}, {status})
}
