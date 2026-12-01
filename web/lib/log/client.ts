"use client"

import type {Action, SiteEvent} from "./event"

/** actually-works 2.2 «clicks the UI and SEES WORKING THING IN THE LOG»: the page's side. Fire and forget; never blocks a click. */

let sid = ""

function session(): string {
  if (sid) return sid
  try {
    sid = sessionStorage.getItem("cm-sid") ?? ""
  } catch {}
  if (!sid) {
    sid = Math.random().toString(36).slice(2, 10)
    try {
      sessionStorage.setItem("cm-sid", sid)
    } catch {}
  }
  return sid
}

/** The page's address for the log; a `task=` in it is the visitor's own words, so only its presence is kept. */
export function here(): string {
  const q = new URLSearchParams(window.location.search)
  if (q.has("task")) q.set("task", "…")
  const search = q.toString()
  return window.location.pathname + (search ? `?${decodeURIComponent(search)}` : "") + window.location.hash
}

export function logEvent(action: Action, fields: Partial<Omit<SiteEvent, "action" | "sid">> = {}): void {
  if (typeof window === "undefined") return
  const event: SiteEvent = {
    action,
    ok: true,
    path: here(),
    device: window.innerWidth < 768 ? "phone" : "laptop",
    ...fields,
    sid: session(),
  }
  const body = JSON.stringify(event)
  try {
    // sendBeacon survives leaving the page (mail app, Telegram, a new page)
    if (navigator.sendBeacon?.("/api/log", new Blob([body], {type: "application/json"}))) return
  } catch {}
  fetch("/api/log", {method: "POST", body, keepalive: true, headers: {"content-type": "application/json"}}).catch((err) =>
    console.warn("site log: not sent", err),
  )
}

/** Short words for an element: its log name, aria label, or visible text. */
export function labelOf(el: HTMLElement): string {
  const named = el.dataset.log || el.getAttribute("aria-label")
  const text = named || el.innerText || el.textContent || ""
  return text.replace(/\s+/g, " ").replace(/^[·•|\s]+/, "").trim().slice(0, 80)
}
