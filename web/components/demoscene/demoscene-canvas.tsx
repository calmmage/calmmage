"use client"

import {useEffect, useRef, useState} from "react"
import {softwareGL, watchFrames} from "./guard"
import {LOADERS} from "./loaders"
import type {DemoHandle} from "./types"
import {logEvent} from "@/lib/log/client"

type Props = {
  slug: string
  /** Full-screen lab page: the direction may use drag, click and keys. */
  interactive?: boolean
}

/**
 * Hosts one demoscene direction: loads only its module, shows its poster until the first frame,
 * pauses it off-screen and in hidden tabs. No WebGL or a failed mount → the poster stays.
 */
export function DemosceneCanvas({slug, interactive = false}: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<"loading" | "live" | "failed">("loading")

  useEffect(() => {
    const canvas = ref.current
    const load = LOADERS[slug]
    if (!canvas || !load) {
      setState("failed")
      return
    }
    setState("loading")
    let handle: DemoHandle | null = null
    let disposed = false
    let onScreen = true
    const apply = () => handle?.setActive(onScreen && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      apply()
    })
    const params = new URLSearchParams(window.location.search)
    const t = Number.parseFloat(params.get("t") ?? "")
    const opts = {
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      fixedT: Number.isFinite(t) ? t : null,
      phone: window.innerWidth < 700,
      interactive,
    }

    // No real GPU → the poster, never a 3 fps page (frozen ?t= frames still render for posters).
    const frozen = opts.still || opts.fixedT !== null
    if (!frozen && !params.has("force") && softwareGL()) {
      console.info(`demoscene ${slug}: software WebGL, showing the poster`)
      logEvent("demo", {what: `${slug} → poster`, why: "software WebGL: no real GPU here"})
      setState("failed")
      return () => io.disconnect()
    }
    let stopWatch = () => {}

    load()
      .then((m) => m.mount(canvas, opts))
      .then((h) => {
        if (disposed) return h.dispose()
        handle = h
        io.observe(canvas)
        document.addEventListener("visibilitychange", apply)
        canvas.dataset.ready = "1"
        setState("live")
        if (!frozen) logEvent("demo", {what: `${slug} → live`, why: opts.phone ? "phone size" : "laptop size"})
        if (!frozen && !params.has("force")) {
          stopWatch = watchFrames(() => {
            console.info(`demoscene ${slug}: under 20 fps here, showing the poster`)
            logEvent("demo", {what: `${slug} → poster`, why: "under 20 fps here"})
            // fade to the poster under it, never a cut (basic-visual-decency 3.2)
            canvas.style.opacity = "0"
            window.setTimeout(() => {
              if (disposed) return
              handle?.dispose()
              handle = null
              setState("failed")
            }, 300)
          })
        }
      })
      .catch((err) => {
        console.warn(`demoscene ${slug}:`, err)
        logEvent("demo", {ok: false, what: `${slug} → poster`, why: `failed to start: ${err instanceof Error ? err.message : String(err)}`})
        if (!disposed) setState("failed")
      })

    return () => {
      disposed = true
      stopWatch()
      io.disconnect()
      document.removeEventListener("visibilitychange", apply)
      handle?.dispose()
    }
  }, [slug, interactive])

  return (
    <div
      className="demoscene-poster absolute inset-0"
      style={{backgroundImage: `url("/demoscene/${slug}.jpg")`}}
      data-demo={slug}
      data-state={state}
    >
      {state !== "failed" && (
        <canvas
          key={slug}
          ref={ref}
          // the poster under it is a still of the same piece: the live scene fades in over it instead of cutting in
          className={`h-full w-full transition-opacity duration-300 ease-out ${state === "live" ? "opacity-100" : "opacity-0"}`}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
