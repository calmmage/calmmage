"use client"

import {useEffect} from "react"

/**
 * One tooltip for the whole site (tooltips-hover): any element with `data-tip` answers on hover,
 * on keyboard focus, and on a tap on phones. Added to <body>, placed next to the element (or next
 * to where the pointer came in, for wide rows), flips at screen edges, never blurred or behind.
 */
export function TipLayer() {
  useEffect(() => {
    const box = document.createElement("div")
    box.id = "tipbox"
    box.setAttribute("role", "tooltip")
    box.className = "tipbox"
    box.hidden = true
    document.body.appendChild(box)

    let owner: HTMLElement | null = null
    let timer = 0
    let gone = 0
    let offAt = 0
    let lastPointer = "mouse"

    // basic-visual-decency 1.3: it leaves faster than it came (90 ms fade), then leaves the page
    const hide = () => {
      window.clearTimeout(timer)
      if (owner) owner.removeAttribute("aria-describedby")
      if (owner) offAt = performance.now()
      owner = null
      box.classList.remove("on", "swap")
      window.clearTimeout(gone)
      gone = window.setTimeout(() => {
        box.hidden = true
        // A closing native dialog releases its top-layer tooltip back to the page.
        if (box.parentElement !== document.body) document.body.appendChild(box)
      }, 100)
    }

    const show = (el: HTMLElement, at?: {x: number; y: number}) => {
      const text = el.getAttribute("data-tip")
      if (!text) return
      // a list whose preview pane already answers on wide screens keeps its tooltip for narrow ones
      const max = el.getAttribute("data-tip-max")
      if (max && window.innerWidth > Number(max)) return
      window.clearTimeout(timer)
      window.clearTimeout(gone)
      // one tooltip was up a moment ago: the next one just moves there, no second entrance (no flicker along a list)
      const swap = box.classList.contains("on") || performance.now() - offAt < 250
      if (owner && owner !== el) owner.removeAttribute("aria-describedby")
      owner = el
      el.setAttribute("aria-describedby", "tipbox")
      const layer = el.closest("dialog[open]") ?? document.body
      if (box.parentElement !== layer) layer.appendChild(box)
      box.textContent = text
      box.hidden = false
      box.classList.toggle("swap", swap)
      if (!swap) box.classList.remove("on")
      const r = el.getBoundingClientRect()
      const w = box.offsetWidth
      const h = box.offsetHeight
      // wide rows / tall cards: next to where the pointer came in, not their far-away centre
      const cx = at && r.width > 280 ? at.x : r.left + r.width / 2
      const top = at && r.height > 120 ? at.y - 14 : r.top
      const bottom = at && r.height > 120 ? at.y + 18 : r.bottom
      const x = Math.min(Math.max(8, cx - w / 2), window.innerWidth - w - 8)
      let y = top - h - 8
      if (y < 56) y = bottom + 8 // under the fixed nav: flip below
      if (y + h > window.innerHeight - 8) y = Math.max(8, top - h - 8)
      box.style.left = `${Math.round(x)}px`
      box.style.top = `${Math.round(y)}px`
      // it grows from the side of its trigger
      const below = y > top
      box.style.setProperty("--tip-from", below ? "-3px" : "3px")
      box.style.setProperty("--tip-origin", `${Math.round(Math.min(Math.max(cx - x, 8), w - 8))}px ${below ? "0%" : "100%"}`)
      void box.offsetWidth
      box.classList.add("on")
    }

    const tipOf = (t: EventTarget | null) =>
      t instanceof Element ? (t.closest("[data-tip]") as HTMLElement | null) : null

    // basic-visual-decency 2.4: what is started from the keyboard does not animate (app/motion.css `[data-input="keys"]`)
    const root = document.documentElement
    const input = (how: "keys" | "pointer") => {
      if (root.dataset.input !== how) root.dataset.input = how
    }
    const onMove = () => input("pointer")
    const onDown = (e: PointerEvent) => {
      lastPointer = e.pointerType || "mouse"
      input("pointer")
    }
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return
      const el = tipOf(e.target)
      if (el && el !== owner) show(el, {x: e.clientX, y: e.clientY})
    }
    const onOut = (e: PointerEvent) => {
      if (!owner || e.pointerType === "touch") return
      const to = e.relatedTarget instanceof Node ? e.relatedTarget : null
      if (to && owner.contains(to)) return
      const next = tipOf(to)
      if (next) show(next, {x: e.clientX, y: e.clientY})
      else hide()
    }
    // phones have no hover: a tap shows the answer for a moment (links still go where they go)
    const onClick = (e: MouseEvent) => {
      if (lastPointer !== "touch") return hide()
      const el = tipOf(e.target)
      // menu and home buttons: a tap opens them, a box over the open menu would only cover it
      if (!el || el.dataset.tipTouch === "off") return hide()
      show(el)
      timer = window.setTimeout(hide, 2600)
    }
    const onFocus = (e: FocusEvent) => {
      const el = tipOf(e.target)
      // a field keeps its answer to hover: no box over the line while typing
      if (el && el.matches(":focus-visible") && !el.matches("input, textarea")) show(el)
    }
    const onKey = (e: KeyboardEvent) => {
      if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) input("keys")
      if (e.key === "Escape") hide()
    }

    document.addEventListener("pointerdown", onDown, true)
    document.addEventListener("pointermove", onMove, {passive: true})
    document.addEventListener("pointerover", onOver)
    document.addEventListener("pointerout", onOut)
    document.addEventListener("click", onClick, true)
    document.addEventListener("focusin", onFocus)
    document.addEventListener("focusout", hide)
    document.addEventListener("keydown", onKey)
    window.addEventListener("scroll", hide, {passive: true, capture: true})
    window.addEventListener("resize", hide)
    return () => {
      document.removeEventListener("pointerdown", onDown, true)
      document.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerover", onOver)
      document.removeEventListener("pointerout", onOut)
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("focusin", onFocus)
      document.removeEventListener("focusout", hide)
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", hide, {capture: true})
      window.removeEventListener("resize", hide)
      window.clearTimeout(gone)
      box.remove()
    }
  }, [])

  return null
}
