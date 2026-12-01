"use client"

import Link from "next/link"
import {useEffect, useState} from "react"
import {cn} from "@/lib/utils"
import {HeroDemo} from "./hero-demo"

/** a) Hero: the realtime demoscene piece behind who he is and the two next steps.
 * Lines: his «Делаем, чтобы просто работало. За вас…» (27–29 Oct 2026) and his 25 Oct 2026 note «… says what he wants on the call →
 * my agents build it → before the next call he gets repo + url + demo video», adapted to «you».
 * design-code (1 Dec 2026): compact text, and one stable toggle (button or T) folds the text away so the demo shows whole. */
export function Hero() {
  const [text, setText] = useState(true)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || t?.closest("input,textarea,[contenteditable]")) return
      if (e.key === "t" || e.key === "T") setText((v) => !v)
      if (e.key === "Escape") setText(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const fade = cn("transition-opacity duration-200 ease-out", text ? "opacity-100" : "pointer-events-none opacity-0")

  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-14 pt-24 md:items-center md:pb-0">
      <HeroDemo text={text} onText={() => setText((v) => !v)} />
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/70 via-30% to-transparent to-55% md:bg-transparent md:bg-[radial-gradient(ellipse_at_16%_55%,oklch(0.08_0.02_240/0.9),oklch(0.08_0.02_240/0.5)_34%,transparent_62%)]",
          fade,
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

      <div className={cn("relative z-10 mx-auto w-full max-w-6xl px-5 [text-shadow:0_1px_16px_oklch(0.08_0.02_240/0.95)] md:px-6", fade)} aria-hidden={!text}>
        <div className="max-w-lg">
          <h1 className="text-4xl font-bold tracking-tight text-[oklch(0.87_0.025_235)] md:text-6xl">Petr Lavrov</h1>
          <p className="mt-3 text-xl font-medium leading-snug text-[oklch(0.83_0.02_235)] md:mt-4 md:text-2xl">We make it just work. For you.</p>
          <p className="mt-3 text-[15px] leading-relaxed text-[oklch(0.78_0.02_235)] md:text-base">
            For people who have the money but no time to poke at AI and set it up. Or who already tried and found out
            it doesn&apos;t work the way they thought.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-[oklch(0.78_0.02_235)] md:text-base">
            You say what you want → my agents build it → you get repo + url + demo video.
          </p>
          <div className="mt-6 flex gap-2.5">
            <Link
              href="/contact"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 active:scale-[0.98] sm:flex-none md:h-10"
            >
              Tell me your task
            </Link>
            <Link
              href="/work"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-md border border-foreground/25 bg-background/30 px-5 text-sm font-medium text-foreground backdrop-blur transition-colors duration-100 hover:border-foreground/55 active:scale-[0.98] sm:flex-none md:h-10"
            >
              See the cases
            </Link>
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] text-foreground/60">
            <a href="#offer" className="text-[oklch(0.83_0.02_235)] hover:text-primary">
              <span className="font-semibold text-foreground">From $100</span> · all prices ↓
            </a>
            <span>Zurich · LLM engineer at Superlinear · before: Google, Magic Leap</span>
          </p>
        </div>
      </div>
    </section>
  )
}
