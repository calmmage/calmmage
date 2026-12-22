"use client"

import {PageWhy} from "@/components/page-why"
import Link from "next/link"
import {useEffect, useState} from "react"
import {ArrowRight, BotMessageSquare, MessageSquareText, PackageCheck} from "lucide-react"
import {cn} from "@/lib/utils"
import {Cue} from "@/components/cue"
import {HeroDemo} from "./hero-demo"
import {cases} from "@/lib/offer/cases"
import {formTip} from "@/lib/offer/tips"
import {tracks} from "@/lib/offer/tracks"

/** All prices on hover of «From 100 CHF», so the jump down is a choice, not a guess. */
const priceTip = tracks.map((t) => `${t.label}: ${t.hint}`).join("\n")

/** The landing's sections below the offer, for the contents line under the buttons. */
const contents = [
  ["#proof", "Cases", "Three real builds: what was asked, what got built, what people said"],
  ["#reviews", "Reviews", "What people said about working with me"],
  ["#contact", "Contact", "Your task in a few words, or book a paid hour"],
] as const

/** His «You say what you want → my agents build it → you get repo + url + demo video», as three steps read left to right. */
const flow = [
  {Icon: MessageSquareText, text: "You say what you want", tip: "On a call, or three lines on the Contact page"},
  {Icon: BotMessageSquare, text: "my agents build it", tip: "Several agents at once; I check that they made something good"},
  {Icon: PackageCheck, text: "you get ", strong: "repo + url + demo video", tip: "The code, a live link, and a video of what you asked versus what got made. Before the next call"},
]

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
          "pointer-events-none absolute inset-0 bg-gradient-to-t from-background from-10% via-background/80 via-50% to-transparent to-[78%] md:bg-transparent md:bg-[radial-gradient(ellipse_at_16%_55%,oklch(0.08_0.02_240/0.9),oklch(0.08_0.02_240/0.5)_34%,transparent_62%)]",
          fade,
        )}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

      <div className={cn("relative z-10 mx-auto w-full max-w-6xl px-5 [text-shadow:0_1px_16px_oklch(0.08_0.02_240/0.95)] md:px-6", fade)} aria-hidden={!text}>
        <div className="max-w-lg">
          {/* his pick, 1 Dec 2026: «Pick the first one, and make it a gif, not a static thing (keep static version too).
              Find the actual original simulation, make it 8k quality» — logo 01: his Feb 2024 lemniscate simulation
              (public/showcase/demo3-lemniscate) as a seamless 20-frame loop, still frame for reduced motion */}
          <h1 className="wordmark-float -ml-1 w-[min(92vw,24rem)] md:w-[36rem]">
            {/* the emblem loops; the name is a separate still image so its letters never shimmer between frames */}
            <span className="flex w-full [filter:drop-shadow(0_8px_22px_oklch(0.08_0.02_240/0.9))_brightness(0.92)]">
              <picture className="w-[28.333%] shrink-0">
                <source srcSet="/wordmark-emblem-still.webp" media="(prefers-reduced-motion: reduce)" />
                {/* eslint-disable-next-line @next/next/no-img-element -- animated WebP: next/image would freeze it */}
                <img src="/wordmark-emblem.webp" alt="" width={408} height={243} fetchPriority="high" className="block h-auto w-full" />
              </picture>
              {/* eslint-disable-next-line @next/next/no-img-element -- pixel-aligned with the emblem beside it */}
              <img src="/wordmark-name.webp" alt="Petr Lavrov · calmmage" width={1032} height={243} fetchPriority="high" className="block h-auto w-[71.667%] shrink-0" />
            </span>
          </h1>
          <p className="mt-3 text-xl font-medium leading-snug text-[oklch(0.83_0.02_235)] md:mt-4 md:text-2xl">We make it just work. For you.</p>
          {/* dont-shit-in-my-eyes «ONE LINERS»: who it is for in one line; his whole sentence one hover away */}
          <p
            className="mt-3 w-fit text-[15px] leading-relaxed text-[oklch(0.78_0.02_235)] md:text-base"
            data-tip="For people who have the money but no time to poke at AI and set it up. Or who already tried and found out it doesn't work the way they thought."
          >
            <Cue text="For people with the money but no time for AI." bold={["the money but no time"]} />
          </p>
          <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-[15px] text-[oklch(0.83_0.02_235)] md:w-max md:text-base">
            {flow.map(({Icon, text, strong, tip}, i) => (
              <li key={text} className="inline-flex items-center gap-1.5" data-tip={tip}>
                <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span>
                  {text}
                  {strong ? <strong className="font-semibold text-foreground">{strong}</strong> : null}
                </span>
                {i < flow.length - 1 ? <ArrowRight className="h-3.5 w-3.5 text-foreground/45" aria-label="then" /> : null}
              </li>
            ))}
          </ol>
          <div className="mt-6 flex gap-2.5">
            <Link
              href="/contact"
              data-tip={formTip}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 active:scale-[0.98] sm:flex-none md:h-10"
            >
              Tell me your task
            </Link>
            <Link
              href="/work"
              data-tip={`${cases.length} real builds, newest first: what was asked, what got built, what people said`}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-md border border-foreground/25 bg-background/30 px-5 text-sm font-medium text-foreground backdrop-blur transition-colors duration-100 hover:border-foreground/55 active:scale-[0.98] sm:flex-none md:h-10"
            >
              See the cases
            </Link>
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13px] text-foreground/60">
            {/* dont-shit-in-my-eyes 4.4 «Table of content at the page start - with main action point sections»: the landing's
                sections, headers only, each one click down */}
            <span className="inline-flex flex-wrap items-baseline gap-x-1.5 text-[oklch(0.83_0.02_235)]">
              <a href="#offer" data-tip={priceTip} className="hover:text-primary">
                <span className="font-semibold text-foreground">From 100 CHF</span> · Services
              </a>
              {contents.map(([href, label, tip]) => (
                <a key={href} href={href} data-tip={tip} className="hover:text-primary">
                  · {label}
                </a>
              ))}
              <span aria-hidden>↓</span>
              <PageWhy page="home" up className="ml-1 self-center" />
            </span>
            <span data-tip="LLM engineer at Superlinear. Before: Magic Leap ← Google ← Luxoft ← Yandex ← WorldQuant ← Moscow State University">
              Zurich · LLM engineer<span className="hidden md:inline"> at Superlinear</span> · before: Google, Magic Leap
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
