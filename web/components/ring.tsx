"use client"

import {useEffect, useState} from "react"
import {cn} from "@/lib/utils"

// Petr, 22 Dec 2026: «there nearby have a sneaky 'phone' button that would lead to that endpoint and actually connect to me live».
// Same button as petrlavrov.com (its components/ring.tsx). The call page is his Direct project (p-instant-consult).
const call = "https://call.37.27.39.224.sslip.io"

/** Lit while his phone is listening; otherwise the call page offers a booked hour. */
export function Ring() {
  const [live, setLive] = useState(false)
  useEffect(() => {
    fetch(`${call}/available`).then((r) => r.json()).then((r) => setLive(r.listening === true), () => {})
  }, [])
  const label = live ? "Call me right now. I'm here" : "Call me right now"
  return (
    <a
      href={`${call}/consult`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      data-tip={label}
      className={cn(
        "group inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors duration-100 hover:text-primary md:h-9 md:w-9",
        live ? "text-primary" : "text-muted-foreground",
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 fill-none stroke-current stroke-[1.9] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d="M5.2 3.6 8 3l2.1 4.6-2 1.8a12.6 12.6 0 0 0 6.5 6.5l1.8-2L21 16l-.6 2.8a2.6 2.6 0 0 1-2.8 2.1A16.6 16.6 0 0 1 3.1 6.4a2.6 2.6 0 0 1 2.1-2.8Z" />
        <path
          className={cn("transition-opacity", live ? "motion-safe:animate-pulse" : "opacity-0 group-hover:opacity-100")}
          d="M14.5 6.2a4.6 4.6 0 0 1 3.3 3.3M15.2 2.6a8.3 8.3 0 0 1 6.2 6.2"
        />
      </svg>
    </a>
  )
}
