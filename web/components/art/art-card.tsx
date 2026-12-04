"use client"

import {Maximize2} from "lucide-react"
import {ArtControls, ArtMedia, ArtPreview, type ArtSettings} from "./art-media"
import type {ArtPiece} from "./catalog"

type Props = {
  piece: ArtPiece
  inStage: boolean
  live: boolean
  settings: ArtSettings
  change: (settings: ArtSettings) => void
  hover: (id: string | null) => void
  open: (piece: ArtPiece) => void
}

export function ArtCard({piece, live, inStage, settings, change, hover, open}: Props) {
  const enter = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && matchMedia("(hover: hover) and (pointer: fine)").matches) hover(piece.id)
  }
  const tip = `${piece.title} · ${piece.summary}`
  return <article id={inStage ? undefined : piece.id} className="art-card lift" onPointerEnter={enter} onPointerLeave={() => hover(null)}>
    <div className="art-window">
      <button className="art-cover" onClick={() => open(piece)} aria-label={`Open ${piece.title}`} data-tip={tip} data-tip-touch="off">
        <ArtPreview piece={piece} settings={settings} eager/>
      </button>
      {live && <ArtMedia piece={piece} settings={settings}/>}
    </div>
    <button className="art-name" data-tip={tip} data-tip-touch="off" onClick={() => open(piece)}>
      {piece.title}<Maximize2 aria-hidden="true" size={14}/>
    </button>
    {live && (piece.variants || piece.kind === "particles") && <div className="art-floating">
      <ArtControls piece={piece} settings={settings} change={change}/>
    </div>}
  </article>
}
