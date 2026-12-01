"use client"

import Link from "next/link"
import {useEffect, useState} from "react"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"
import {DEMOS, HERO_DEFAULT, demoBySlug, nextDemo} from "@/components/demoscene/catalog"

/** The hero background: the shipped direction, or another one picked with ?demo=<slug>. */
export function HeroDemo() {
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
      <Link
        href="/lab"
        className="absolute bottom-4 left-6 z-10 font-mono text-xs text-foreground/60 transition-colors hover:text-foreground md:hidden"
      >
        realtime · {info.title.toLowerCase()} · all {DEMOS.length} backgrounds →
      </Link>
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
      </div>
    </>
  )
}
