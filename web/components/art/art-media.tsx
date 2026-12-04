"use client"

import {useEffect, useRef, useState} from "react"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"
import {logEvent} from "@/lib/log/client"
import {TECH_BACKDROPS, type ArtPiece, type ParticleShape, type TechBackdrop} from "./catalog"

export type ArtSettings = {shape: ParticleShape; bg: TechBackdrop["id"]; variant: number}
export const defaults: ArtSettings = {shape: "lemniscate", bg: "blueprint", variant: 0}

export function ArtControls({piece, settings, change}: {
  piece: ArtPiece; settings: ArtSettings; change: (v: ArtSettings) => void
}) {
  if (piece.variants) return <div className="art-controls" role="group" aria-label="Curtain design">
    {piece.variants.map((v, i) => <button key={v.id} aria-pressed={i === settings.variant}
      data-tip={v.label + " curtain"} onClick={() => change({...settings, variant: i})}>{v.label}</button>)}
  </div>
  if (piece.kind !== "particles") return null
  return <div className="art-controls" role="group" aria-label="Particle settings">
    {(["lemniscate", "heart"] as const).map(s => <button key={s} aria-pressed={s === settings.shape}
      data-tip={s === "heart" ? "Heart-shaped particle field" : "Figure-eight particle field"}
      onClick={() => change({...settings, shape: s})}>{s === "heart" ? "Heart" : "Lemniscate"}</button>)}
    <select aria-label="Backdrop" data-tip={`Backdrop · ${TECH_BACKDROPS.find(b => b.id === settings.bg)?.label}`} value={settings.bg}
      onChange={e => change({...settings, bg: e.target.value as TechBackdrop["id"]})}>
      {TECH_BACKDROPS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
    </select>
  </div>
}

export function previewFile(piece: ArtPiece, settings: ArtSettings) {
  if (piece.kind === "particles" && settings.shape === "heart") return "/art-previews/particles-heart.gif"
  return piece.variants?.[settings.variant]?.gif ?? piece.gif
}

export function ArtMedia({piece, settings, stage = false}: {
  piece: ArtPiece; settings: ArtSettings; stage?: boolean
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState("")
  const src = piece.kind === "particles" ? "/showcase/particles/index.html?hud=0"
    : piece.id === "the-mantle" ? piece.iframeSrc : stage ? piece.modalSrc ?? piece.iframeSrc : piece.iframeSrc
  useEffect(() => {
    if (piece.kind === "particles" && ready) frame.current?.contentWindow?.postMessage(
      {type: "particles:set", shape: settings.shape, bg: settings.bg}, window.location.origin)
  }, [ready, piece.kind, settings.shape, settings.bg])
  useEffect(() => {
    if (piece.id !== "the-mantle" && piece.kind !== "particles") return
    const report = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === "art:interaction" && typeof event.data.result === "string")
        logEvent("demo", {what: piece.title, why: event.data.result, ok: event.data.ok !== false})
    }
    window.addEventListener("message", report)
    return () => window.removeEventListener("message", report)
  }, [piece])
  if (piece.demoSlug) return <DemosceneCanvas slug={piece.demoSlug} interactive />
  if (!src) return null
  if (failure) return <span className="art-warning" role="status" tabIndex={0}
    aria-label={failure} data-tip={failure}>Preview only</span>
  function fail(reason: string) {
    setFailure(reason)
    logEvent("demo", {ok: false, what: piece.title, to: src, why: reason})
  }
  function loaded() {
    if (piece.id === "the-mantle" || piece.kind === "particles") {
      const doc = frame.current?.contentDocument
      const selector = piece.id === "the-mantle" ? "#cloth[data-nodes]" : "#stage[data-ready]"
      if (!doc?.querySelector(selector))
        return fail(doc?.querySelector(".error:not([hidden])")?.textContent || "The interactive artwork could not start.")
    }
    setReady(true)
    logEvent("demo", {what: piece.title, to: src, why: stage ? "stage frame loaded" : "hover frame loaded"})
  }
  return <>
    {!ready && <progress className="art-loading" aria-label={`Loading ${piece.title}`}/>}
    <iframe ref={frame} title={piece.title + (stage ? " full stage" : " interactive")} src={src}
      className="art-frame" style={{opacity: ready ? 1 : 0}} onError={() => fail("Interactive frame failed to load")} onLoad={loaded}/>
  </>
}

export function ArtPreview({piece, settings, eager}: {piece: ArtPiece; settings: ArtSettings; eager?: boolean}) {
  const src = previewFile(piece, settings)
  return <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={src.replace(/\.gif$/, ".webp")}/>
    <img src={src} alt={piece.title} loading={eager ? "eager" : "lazy"} decoding="async" />
  </picture>
}
