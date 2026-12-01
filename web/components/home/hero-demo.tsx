"use client"

import Link from "next/link"
import {useEffect, useState} from "react"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"
import {DEMOS, HERO_DEFAULT, demoBySlug, nextDemo} from "@/components/demoscene/catalog"

/** The hero background: the shipped direction, or another one picked with ?demo=<slug>. */
export function HeroDemo({text, onText}: {text: boolean; onText: () => void}) {
  const [slug, setSlug] = useState<string | null>(null)

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("demo")
    setSlug(demoBySlug(asked) ? asked : HERO_DEFAULT)
  }, [])

  const info = demoBySlug(slug ?? HERO_DEFAULT)!
  const next = nextDemo(info.slug)

  return (
    <>
      {slug ? (
        <DemosceneCanvas key={slug} slug={slug} />
      ) : (
        <div className="demoscene-poster absolute inset-0" style={{backgroundImage: `url("/demoscene/${HERO_DEFAULT}.jpg")`}} />
      )}
      {/* phone: one tap to the lab (the full label needs the width) */}
      <div className="absolute inset-x-5 bottom-3 z-10 flex items-center justify-between gap-3 font-mono text-xs text-foreground/60 md:hidden">
        <Link href="/lab" className="inline-flex min-h-9 items-center transition-colors hover:text-foreground">
          realtime · {info.title.toLowerCase()} · all {DEMOS.length} →
        </Link>
        <TextToggle text={text} onText={onText} />
      </div>
      <div className="absolute bottom-4 right-6 z-10 hidden items-center gap-3 font-mono text-[13px] text-foreground/65 md:flex">
        <Link href={`/lab/${info.slug}`} className="transition-colors hover:text-foreground" title={info.stack}>
          realtime · {info.title.toLowerCase()}
        </Link>
        <span aria-hidden="true">·</span>
        {/* full load on purpose: the hero picks its direction once, on mount */}
        <a href={`/?demo=${next.slug}`} className="transition-colors hover:text-foreground" title={next.line}>
          next: {next.title.toLowerCase()} →
        </a>
        <span aria-hidden="true">·</span>
        <Link href="/lab" className="transition-colors hover:text-foreground">
          all {DEMOS.length} backgrounds
        </Link>
        <span aria-hidden="true">·</span>
        <TextToggle text={text} onText={onText} />
      </div>
    </>
  )
}

/** Stable toggle: same place, its state shown by the switch itself, not by swapping the word. */
function TextToggle({text, onText}: {text: boolean; onText: () => void}) {
  return (
    <button
      type="button"
      onClick={onText}
      aria-pressed={text}
      title={text ? "Hide the text and watch the demo (T)" : "Show the text again (T)"}
      className="group inline-flex min-h-9 items-center gap-2 font-mono transition-colors hover:text-foreground"
    >
      text
      <span className={`relative h-3.5 w-6 rounded-full border transition-colors duration-150 ${text ? "border-primary/70 bg-primary/30" : "border-foreground/40"}`} aria-hidden>
        <span className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full transition-all duration-150 ease-out ${text ? "left-[13px] bg-primary" : "left-[2px] bg-foreground/60"}`} />
      </span>
    </button>
  )
}
