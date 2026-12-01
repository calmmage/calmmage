"use client"

import {useEffect, useRef, useState} from "react"
import {usePathname, useRouter} from "next/navigation"
import {ChevronLeft, ChevronRight} from "lucide-react"
import {localeFromPath} from "@/lib/i18n"
import {neighbours, type Neighbour} from "@/lib/screens"
import {cn} from "@/lib/utils"

// Petr, 23 Nov 2026: «We can scroll left and right to go between those screens» · Entry Point, 20 Nov: «OBVIOUSLY i want a
// dragging animation, not just OPEN ON GESTURE». The page follows the finger, the next page's name slides in from its
// side; letting go past a third of the width (or a flick) goes there.

const EDGE = 18 // iOS back/forward swipes start at the screen edge: leave them to the browser
const COMMIT = 0.3
const FLICK = 0.35 // px per ms: a quick thumb flick (75 px in ~170 ms) goes too
const MS = 220
const NUDGE = 96 // the next page's icon shows
const NUDGED = "screens.nudged"

type Peek = {to: Neighbour; side: "left" | "right"}

/** A touch here is not a page swipe: fields, interactive canvases, anything that scrolls sideways itself. */
function ownsDrag(el: Element | null): boolean {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (n.matches("input, textarea, select, [contenteditable], [data-no-swipe], [role=dialog]")) return true
    if (n.scrollWidth > n.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true
  }
  return false
}

/** What slides: the page under the bar. The nav bar stays put like an app's top bar (a transform on its parent would unfix it). */
function movers(main: HTMLElement): HTMLElement[] {
  return Array.from(main.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== "NAV")
}

const move = (els: HTMLElement[], css: Partial<Record<"transform" | "transition" | "willChange", string>>) =>
  els.forEach((el) => Object.assign(el.style, css))

export function PageSwipe() {
  const pathname = usePathname()
  const router = useRouter()
  const panel = useRef<HTMLDivElement>(null)
  const [peek, setPeek] = useState<Peek | null>(null)
  const [leaving, setLeaving] = useState(false)
  const busy = useRef(false)

  // neighbours ready before the finger lifts
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return
    const nb = neighbours(pathname, localeFromPath(pathname))
    for (const n of [nb.prev, nb.next]) if (n) router.prefetch(n.href)
  }, [pathname, router])

  // the new page is under the panel: let the panel go
  useEffect(() => {
    if (!leaving) return
    const el = panel.current
    if (el) {
      el.style.transition = `opacity ${MS}ms ease-out`
      el.style.opacity = "0"
    }
    busy.current = false
    const t = window.setTimeout(() => {
      setPeek(null)
      setLeaving(false)
    }, MS)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // once per browser: show that the pages sit side by side. The page shifts to show the next page's edge, then
  // settles back. Only at the top, before the first touch; a touch cancels it.
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    try {
      if (localStorage.getItem(NUDGED)) return
    } catch {
      return
    }
    const next = neighbours(pathname, localeFromPath(pathname)).next
    if (!next) return
    let touched = false
    const off = () => (touched = true)
    document.addEventListener("touchstart", off, {passive: true})
    const timers: number[] = []
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(() => !touched && f(), ms))
    later(2600, () => {
      const main = document.querySelector("main")
      if (busy.current || !main || window.scrollY > 40) return
      try {
        localStorage.setItem(NUDGED, "1")
      } catch {}
      const parts = movers(main)
      setPeek({to: next, side: "right"})
      later(40, () => {
        const p = panel.current
        const ease = "transform 460ms cubic-bezier(.3,.7,.2,1)"
        main.style.overflowX = "clip"
        move(parts, {transition: ease, transform: `translate3d(${-NUDGE}px,0,0)`})
        if (p) Object.assign(p.style, {transition: ease, transform: `translate3d(${window.innerWidth - NUDGE}px,0,0)`})
        later(1000, () => {
          move(parts, {transform: ""})
          if (p) p.style.transform = `translate3d(${window.innerWidth}px,0,0)`
          later(480, () => {
            move(parts, {transition: ""})
            main.style.overflowX = ""
            setPeek(null)
          })
        })
      })
    })
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      document.removeEventListener("touchstart", off)
    }
  }, [pathname])

  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let s: {x: number; y: number; t: number; dir: "h" | "v" | null; dx: number; main: HTMLElement[]; prev?: Neighbour; next?: Neighbour; to?: Neighbour} | null = null

    const place = (dx: number) => {
      if (!s) return
      const w = window.innerWidth
      const to = dx > 0 ? s.prev : s.next
      const x = to ? dx : dx * 0.22 // the last page: it gives a little and comes back
      move(s.main, {transform: `translate3d(${x}px,0,0)`})
      const p = panel.current
      if (p && to) p.style.transform = `translate3d(${dx > 0 ? dx - w : w + dx}px,0,0)`
    }

    const settle = (main: HTMLElement[], x: number, done: () => void) => {
      const p = panel.current
      const ease = `transform ${reduce ? 0 : MS}ms cubic-bezier(.2,.8,.2,1)`
      move(main, {transition: ease, transform: `translate3d(${x}px,0,0)`})
      if (p) {
        p.style.transition = ease
        const w = window.innerWidth
        p.style.transform = x === 0 ? `translate3d(${(p.dataset.side === "left" ? -1 : 1) * w}px,0,0)` : "translate3d(0,0,0)"
      }
      window.setTimeout(done, reduce ? 0 : MS)
    }

    const clear = (main: HTMLElement[]) => {
      move(main, {transition: "", transform: "", willChange: ""})
      if (main[0]?.parentElement) main[0].parentElement.style.overflowX = ""
    }

    const onStart = (e: TouchEvent) => {
      if (busy.current || e.touches.length > 1) return
      const t = e.touches[0]
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return
      if (ownsDrag(e.target as Element) || document.querySelector("[aria-haspopup][aria-expanded=true]")) return
      const nb = neighbours(location.pathname, localeFromPath(location.pathname))
      const main = document.querySelector("main")
      if (!main || (!nb.prev && !nb.next)) return
      s = {x: t.clientX, y: t.clientY, t: e.timeStamp, dir: null, dx: 0, main: movers(main), ...nb}
    }

    const onMove = (e: TouchEvent) => {
      if (!s) return
      const t = e.touches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      if (!s.dir) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          if (Math.abs(dx) > Math.abs(dy) && e.cancelable) e.preventDefault()
          return
        }
        if (Math.abs(dx) < Math.abs(dy) * 1.2) {
          s = null // a scroll: the browser's
          return
        }
        s.dir = "h"
        move(s.main, {willChange: "transform", transition: ""})
        // the moved page must not widen the layout viewport (phones grow it to fit, and the full-width bar with it)
        if (s.main[0]?.parentElement) s.main[0].parentElement.style.overflowX = "clip"
      }
      if (e.cancelable) e.preventDefault()
      s.dx = dx
      const to = dx > 0 ? s.prev : s.next
      if (to !== s.to) {
        s.to = to
        setPeek(to ? {to, side: dx > 0 ? "left" : "right"} : null)
      }
      place(dx)
    }

    const onEnd = (e: TouchEvent) => {
      if (!s || s.dir !== "h") {
        s = null
        return
      }
      const {main, dx, to} = s
      const v = Math.abs(dx) / Math.max(1, e.timeStamp - s.t)
      s = null
      const w = window.innerWidth
      if (to && (Math.abs(dx) > w * COMMIT || (v > FLICK && Math.abs(dx) > 40))) {
        busy.current = true
        settle(main, dx > 0 ? w : -w, () => {
          setLeaving(true)
          router.push(to.href)
          // the old <main> is gone with the old page; if it is still here, put it back
          window.setTimeout(() => {
            if (!main[0]?.isConnected) return
            busy.current = false
            clear(main)
            setPeek(null)
          }, 4000)
        })
      } else {
        settle(main, 0, () => {
          clear(main)
          setPeek(null)
        })
      }
    }

    document.addEventListener("touchstart", onStart, {passive: true})
    document.addEventListener("touchmove", onMove, {passive: false})
    document.addEventListener("touchend", onEnd)
    document.addEventListener("touchcancel", onEnd)
    return () => {
      document.removeEventListener("touchstart", onStart)
      document.removeEventListener("touchmove", onMove)
      document.removeEventListener("touchend", onEnd)
      document.removeEventListener("touchcancel", onEnd)
    }
  }, [router])

  if (!peek) return null
  const {to, side} = peek
  const Arrow = side === "left" ? ChevronLeft : ChevronRight
  return (
    <div
      ref={panel}
      data-side={side}
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-0 z-40 flex flex-col justify-center gap-3 bg-background px-6",
        side === "left" ? "items-end text-right shadow-[12px_0_32px_oklch(0_0_0/0.5)]" : "items-start text-left shadow-[-12px_0_32px_oklch(0_0_0/0.5)]",
      )}
      style={{transform: `translate3d(${side === "left" ? "-100%" : "100%"},0,0)`}}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card text-primary">
        <to.Icon className="h-7 w-7" aria-hidden />
      </span>
      <span className="flex items-center gap-1 text-2xl font-semibold tracking-tight text-foreground">
        {side === "left" && <Arrow className="h-5 w-5 text-muted-foreground" aria-hidden />}
        {to.title}
        {side === "right" && <Arrow className="h-5 w-5 text-muted-foreground" aria-hidden />}
      </span>
      <span className="max-w-[16rem] text-sm leading-snug text-muted-foreground">{to.tip}</span>
    </div>
  )
}
