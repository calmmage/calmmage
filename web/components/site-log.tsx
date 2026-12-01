"use client"

import {useEffect} from "react"
import {usePathname} from "next/navigation"
import {labelOf, logEvent} from "@/lib/log/client"

const CLICKABLE = "a,button,summary,[role=button],[role=radio],[role=tab],[data-log]"

/** The last press, so the page it opens can say which click led there and how long it took. */
let last: {what: string; at: number} | null = null
let opened = false

/**
 * actually-works 1.1 + 2.2: every page opened, every press and every script error on calmmage.com is one line in the site log
 * (/api/log → Vercel logs + the Blob store). Mounted once in the layout.
 */
export function SiteLog() {
  const path = usePathname()

  // a page opened: on first load its load time, after a press the press-to-page time
  useEffect(() => {
    const now = performance.now()
    const recent = last && now - last.at < 8000 ? last : null
    last = null
    if (!opened) {
      opened = true
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      const from = document.referrer ? hostOf(document.referrer) : undefined
      logEvent("page", {ms: nav?.domContentLoadedEventEnd || now, what: from ? `opened from ${from}` : "opened"})
    } else {
      logEvent("page", {ms: recent ? now - recent.at : undefined, what: recent ? `via ${recent.what}` : "back / forward"})
    }
  }, [path])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(CLICKABLE)
      if (!el) return
      const what = labelOf(el) || el.tagName.toLowerCase()
      const href = el instanceof HTMLAnchorElement ? el.getAttribute("href") ?? undefined : undefined
      last = {what, at: performance.now()}
      logEvent("click", {what, to: href && whereTo(href)})
    }
    const onError = (e: ErrorEvent) =>
      logEvent("error", {ok: false, what: e.message, why: `${e.filename?.split("/").pop() ?? "?"}:${e.lineno}:${e.colno}`})
    const onReject = (e: PromiseRejectionEvent) =>
      logEvent("error", {ok: false, what: "unhandled promise", why: String(e.reason?.message ?? e.reason).slice(0, 300)})
    document.addEventListener("click", onClick, {capture: true})
    window.addEventListener("error", onError)
    window.addEventListener("unhandledrejection", onReject)
    return () => {
      document.removeEventListener("click", onClick, {capture: true})
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onReject)
    }
  }, [])

  return null
}

/** A link's target without its query when it leaves the site: a mail or Telegram draft carries the visitor's words. */
function whereTo(href: string): string {
  if (href.startsWith("/") || href.startsWith("#")) return href.slice(0, 200)
  return href.split(/[?#]/)[0].slice(0, 200)
}

function hostOf(url: string): string | undefined {
  try {
    const h = new URL(url).host
    return h === window.location.host ? undefined : h
  } catch {
    return undefined
  }
}
