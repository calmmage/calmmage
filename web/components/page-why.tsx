"use client"

import {useEffect, useRef, useState} from "react"
import {why} from "@/lib/why"

/** One «i» per page: Petr's own words asking for it, with their source (dont-shit-in-my-eyes 2.3). Click opens, click outside or Esc closes. */
/** `up`: opens above the «i», for an «i» low on the first screen. */
export function PageWhy({page, up = false, className = ""}: {page: keyof typeof why; up?: boolean; className?: string}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", out)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("pointerdown", out)
      document.removeEventListener("keydown", esc)
    }
  }, [open])
  return (
    <span ref={box} className={`relative inline-flex align-middle ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Why this page: Petr's own words"
        data-tip={open ? undefined : "Why this page: Petr's own words asking for it"}
        onClick={() => setOpen((o) => !o)}
        className="grid h-6 w-6 place-items-center rounded-full border border-foreground/30 font-serif text-[13px] italic leading-none text-foreground/70 transition-colors duration-100 hover:border-primary hover:text-primary active:scale-95 aria-expanded:border-primary aria-expanded:text-primary"
      >
        i
      </button>
      {open && (
        <span
          role="dialog"
          className={`swap-in absolute left-0 ${up ? "bottom-8" : "top-8"} z-40 block w-[min(24rem,calc(100vw-2.5rem))] max-sm:fixed max-sm:inset-x-5 max-sm:bottom-auto max-sm:top-20 max-sm:w-auto rounded-lg border border-border bg-background/95 p-4 text-left text-sm font-normal not-italic tracking-normal shadow-xl backdrop-blur`}
        >
          <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/50">Why this page, in his words</span>
          {why[page].map((q) => (
            <span key={q.said} className="mt-3 block border-l-2 border-pen/60 pl-3 first-of-type:mt-0">
              <span className="block text-foreground">«{q.said}»</span>
              {q.en && <span className="block text-foreground/60">{q.en}</span>}
              <span className="mt-1 block text-xs text-foreground/45">{q.source}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
