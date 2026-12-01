"use client"

import {useEffect} from "react"
import {usePathname} from "next/navigation"

/** dont-shit-in-my-eyes 5.5 «DEEPLINK = HUGE FUCKING GLOWING BORDER AROUND WHERE I NEED TO LOOK AT»:
 * a link to #something lands on that place and rings it for two seconds, on load, on hash change and on in-page clicks. */
export function LandingGlow() {
  // a jump from another page (Next Link to /services#how) fires no hashchange: ring again once the new page is in
  const path = usePathname()
  useEffect(() => {
    let timer: number | undefined
    const ring = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const at = id ? document.getElementById(id) : null
      if (!at) return
      // a whole section would ring the whole screen: ring its heading, the «specific place»
      const el = at.matches("section") ? (at.querySelector<HTMLElement>("h1,h2,h3") ?? at) : at
      document.querySelectorAll(".landed").forEach((x) => x.classList.remove("landed"))
      void el.offsetWidth
      el.classList.add("landed")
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
