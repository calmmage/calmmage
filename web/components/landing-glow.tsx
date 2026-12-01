"use client"

import {useEffect} from "react"
import {usePathname} from "next/navigation"
import {logEvent} from "@/lib/log/client"

/** dont-shit-in-my-eyes 5.5 «DEEPLINK = HUGE FUCKING GLOWING BORDER AROUND WHERE I NEED TO LOOK AT»:
 * a link to #something lands on that place and rings it for two seconds, on load, on hash change and on in-page clicks. */
export function LandingGlow() {
  // a jump from another page (Next Link to /services#how) fires no hashchange: ring again once the new page is in
  const path = usePathname()
  useEffect(() => {
    let timer: number | undefined
    // the click and its hashchange both ring: one log line per landing
    let said = ""
    const say = (key: string, fields: Parameters<typeof logEvent>[1]) => {
      if (said === key) return
      said = key
      window.setTimeout(() => (said = ""), 1000)
      logEvent("land", fields)
    }
    const ring = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const at = id ? document.getElementById(id) : null
      if (!id) return
      // actually-works 2.2: a #link says in the log whether its place was there
      if (!at) return say(id, {ok: false, to: `#${id}`, why: "no element with this id on the page"})
      // a whole section would ring the whole screen: ring its heading, the «specific place»
      const el = at.matches("section") ? (at.querySelector<HTMLElement>("h1,h2,h3") ?? at) : at
      document.querySelectorAll(".landed").forEach((x) => x.classList.remove("landed"))
      void el.offsetWidth
      el.classList.add("landed")
      const name = (el.matches("h1,h2,h3") ? el : el.querySelector("h1,h2,h3") ?? el).textContent?.trim().slice(0, 40)
      say(id, {to: `#${id}`, what: `rang ${el.tagName.toLowerCase()}${name ? ` «${name}»` : ""}`})
      window.clearTimeout(timer)
      timer = window.setTimeout(() => el.classList.remove("landed"), 2200)
    }
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href*='#']")
      if (a) window.setTimeout(ring, 120)
    }
    const first = window.setTimeout(ring, 400)
    window.addEventListener("hashchange", ring)
    document.addEventListener("click", onClick)
    return () => {
      window.clearTimeout(first)
      window.clearTimeout(timer)
      window.removeEventListener("hashchange", ring)
      document.removeEventListener("click", onClick)
    }
  }, [path])
  return null
}
