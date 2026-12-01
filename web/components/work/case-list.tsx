"use client"

import {useEffect, useState} from "react"
import {CaseRow} from "./case-row"
import {cases} from "@/lib/offer/cases"
import {services, type ServiceId} from "@/lib/offer/services"
import {cn} from "@/lib/utils"
import Link from "next/link"

/** All cases with a filter by service; the filter lives in the URL (?service=). */
export function CaseList() {
  const [filter, setFilter] = useState<ServiceId | "all">("all")

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("service")
    if (s && services.some((x) => x.id === s)) setFilter(s as ServiceId)
  }, [])

  const pick = (id: ServiceId | "all") => {
    setFilter(id)
    const url = id === "all" ? "/work" : `/work?service=${id}`
    window.history.replaceState(null, "", url)
  }

  const shown = filter === "all" ? cases : cases.filter((c) => c.services.includes(filter))
  const tabs: {id: ServiceId | "all"; label: string; n: number}[] = [
    {id: "all", label: "All", n: cases.length},
    ...services.map((s) => ({id: s.id, label: s.title, n: cases.filter((c) => c.services.includes(s.id)).length})).filter((t) => t.n > 0),
  ]

  return (
    <>
      <div className="-mx-6 mt-10 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:px-0" role="tablist" aria-label="Filter by service">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={filter === t.id}
            onClick={() => pick(t.id)}
            className={cn(
              "min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm transition-colors",
              filter === t.id ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label} <span className="ml-1 opacity-60">{t.n}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 border-t border-border">
        {shown.map((c) => (
          <CaseRow key={c.id} c={c} compact />
        ))}
      </div>
      <ListNext filter={filter} />
    </>
  )
}

/** Under the list: the next step for what is shown, the filtered service's own action or the task form. */
function ListNext({filter}: {filter: ServiceId | "all"}) {
  const s = services.find((x) => x.id === filter)
  const action = s?.action ?? {label: "Tell me your task", href: "/contact"}
  const cls = "inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground hover:bg-primary/90"
  return (
    <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <p className="text-lg text-foreground">{s ? `${s.title} · ${s.price}` : "Want one like these?"}</p>
      {action.external ? (
        <a href={action.href} target="_blank" rel="noopener noreferrer" className={cls}>
          {action.label} ↗
        </a>
      ) : (
        <Link href={action.href} className={cls}>
          {action.label}
        </Link>
      )}
    </div>
  )
}
