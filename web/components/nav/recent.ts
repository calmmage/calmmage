"use client"

import {useEffect, useState} from "react"
import {SUBPAGES, type SubPage} from "@/lib/screens"

const KEY = "screens.recent"
const SHOWN = 3

const read = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]")
  } catch {
    return []
  }
}

/**
 * The cases and lab pieces opened last (newest first, kept in this browser), plus the one open now. Shown in app order,
 * so rows keep their places from one opening of the menu to the next (mobile-navigation rule 5).
 */
export function useRecentSubPages(now?: SubPage): SubPage[] {
  const [hrefs, setHrefs] = useState<string[]>([])
  useEffect(() => {
    let list = read()
    if (now) {
      list = [now.href, ...list.filter((h) => h !== now.href)].slice(0, 20)
      try {
        localStorage.setItem(KEY, JSON.stringify(list))
      } catch {}
    }
    setHrefs(list)
  }, [now])
  const keep = new Set(hrefs.slice(0, SHOWN))
  if (now) keep.add(now.href)
  return SUBPAGES.filter((p) => keep.has(p.href))
}
