"use client"

import Link from "next/link"
import {useRouter} from "next/navigation"
import {useEffect, useMemo, useRef, useState} from "react"
import {cases, restTitle, shortTitle, type Case} from "@/lib/offer/cases"
import {services, type ServiceId} from "@/lib/offer/services"
import {cn} from "@/lib/utils"
import {caseTip} from "./case-row"
import {CasePreview} from "./case-preview"
import {ListNext} from "./list-next"

/** Month lane label: the year only when it is not this one (design-code «Sticky date lanes»). */
function laneOf(ym: string): string {
  const [y, m] = ym.split("-").map(Number)
  const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {month: "long", timeZone: "UTC"})
  return y === new Date().getFullYear() ? month : `${month} ${y}`
}

const dot: Record<Case["state"]["tone"], string> = {
  live: "bg-emerald-400",
  done: "bg-primary",
  taught: "bg-violet-400",
  negative: "bg-amber-400",
}

/** All cases, the references way: quiet search, small filter tabs (count on the selected one only), sticky month lanes,
 * one line per case, the hovered or ↑↓ case previewed on the right. Filter lives in the URL (?service=). */
export function CaseList() {
  const router = useRouter()
  const [filter, setFilter] = useState<ServiceId | "all">("all")
  const [q, setQ] = useState("")
  const [rich, setRich] = useState(false)
  const [sel, setSel] = useState(cases[0].id)
  const search = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("service")
    if (s && services.some((x) => x.id === s)) setFilter(s as ServiceId)
  }, [])

  const pick = (id: ServiceId | "all") => {
    setFilter(id)
    window.history.replaceState(null, "", id === "all" ? "/work" : `/work?service=${id}`)
  }

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return cases
      .filter((c) => filter === "all" || c.services.includes(filter))
      .filter((c) => words.every((w) => `${c.title} ${c.for} ${c.outcome ?? ""}`.toLowerCase().includes(w)))
  }, [filter, q])
  const current = shown.find((c) => c.id === sel) ?? shown[0]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input,textarea")
      if (e.key === "/" && !typing) return void (e.preventDefault(), search.current?.focus())
      if (e.key === "Escape" && typing) return void (setQ(""), search.current?.blur())
      if (!current || (typing && e.target !== search.current)) return
      const at = shown.indexOf(current)
      const step = {ArrowDown: 1, ArrowUp: -1}[e.key]
      if (step) {
        e.preventDefault()
        const next = shown[Math.min(shown.length - 1, Math.max(0, at + step))]
        setSel(next.id)
        document.getElementById(`case-${next.id}`)?.scrollIntoView({block: "nearest"})
      }
      if (e.key === "Enter" && e.target === search.current) router.push(`/work/${current.id}`)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [current, shown, router])

  const tabs = [
    {id: "all" as const, label: "All", n: cases.length, tip: `All ${cases.length} cases, newest first`},
    ...services
      .map((s) => ({id: s.id, label: s.title, n: cases.filter((c) => c.services.includes(s.id)).length, tip: `${s.title} · ${s.price}\n${s.line}`}))
      .filter((t) => t.n > 0),
  ]
  const lanes = shown.reduce<{lane: string; items: Case[]}[]>((acc, c) => {
    const lane = laneOf(c.date)
    if (acc.at(-1)?.lane === lane) acc.at(-1)!.items.push(c)
    else acc.push({lane, items: [c]})
    return acc
  }, [])

  return (
    <>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <div className="min-w-0">
          <div className="flex items-center gap-3 border-b border-border">
            <input
              ref={search}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              data-tip="Search by title, who it was for, outcome. Keys: / to search, ↑ ↓ to move, Enter to open, Esc to clear"
              className="h-10 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground/60 focus:outline-none md:h-9 md:text-sm"
            />
            <button
              type="button"
              aria-pressed={rich}
              onClick={() => setRich((v) => !v)}
              data-tip={rich ? "Back to one line per case" : "Show each case's outcome under its title"}
              className="inline-flex min-h-9 items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              details
              <span className={cn("relative h-3.5 w-6 rounded-full border transition-colors", rich ? "border-primary/70 bg-primary/30" : "border-foreground/30")} aria-hidden>
                <span className={cn("absolute left-[2px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full transition-[translate,background-color] duration-150 ease-out", rich ? "translate-x-[11px] bg-primary" : "bg-foreground/50")} />
              </span>
            </button>
          </div>
          <div className="-mx-5 mt-2 flex gap-1 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="tablist" aria-label="Filter by service">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={filter === t.id}
                data-tip={filter === t.id ? t.tip : `${t.tip}\n${t.n} cases`}
                onClick={() => pick(t.id)}
                className={cn(
                  "min-h-9 shrink-0 whitespace-nowrap rounded px-2 text-xs transition-colors duration-100 md:min-h-7",
                  filter === t.id ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                {filter === t.id ? <span className="ml-1.5 tabular-nums text-muted-foreground">{shown.length}</span> : null}
              </button>
            ))}
          </div>

          <div className="mt-2">
            {lanes.length === 0 ? <p className="py-6 text-sm text-muted-foreground">Nothing matches</p> : null}
            {lanes.map(({lane, items}) => (
              <section key={lane} aria-label={lane}>
                <h2 className="sticky top-[49px] z-10 bg-background/95 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
                  {lane}
                </h2>
                <ul>
                  {items.map((c) => (
                    <li key={c.id}>
                      <Row c={c} rich={rich} on={c.id === current?.id} onSel={() => setSel(c.id)} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20">{current ? <CasePreview key={current.id} c={current} /> : null}</div>
        </aside>
      </div>
      <ListNext filter={filter} />
    </>
  )
}

/** One case, one line: state dot · name · rest of the title · how long. The full line and who it was for on hover. */
function Row({c, rich, on, onSel}: {c: Case; rich: boolean; on: boolean; onSel: () => void}) {
  return (
    <Link
      id={`case-${c.id}`}
      href={`/work/${c.id}`}
      onMouseEnter={onSel}
      onFocus={onSel}
      data-tip={caseTip(c)}
      data-tip-max="1023"
      className={cn(
        "-mx-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-md px-2 py-2 text-sm transition-colors duration-75 md:py-1.5",
        on ? "hover:bg-foreground/[0.05] lg:bg-foreground/[0.07] lg:hover:bg-foreground/[0.1]" : "hover:bg-foreground/[0.05]",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[c.state.tone])} aria-hidden />
      <span className="truncate">
        <span className="font-medium text-foreground">{shortTitle(c)}</span>
        {restTitle(c) ? <span className="text-muted-foreground">: {restTitle(c)}</span> : null}
      </span>
      <span className="whitespace-nowrap text-[11px] tabular-nums text-muted-foreground/80">
        {c.state.label}
        {c.took ? <span className="hidden sm:inline"> · {c.took}</span> : null}
      </span>
      {rich && c.outcome ? <span className="col-start-2 col-end-4 truncate text-xs text-muted-foreground">{c.outcome}</span> : null}
    </Link>
  )
}
