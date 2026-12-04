"use client"

import {useEffect, useRef} from "react"
import {ArrowUpRight, X} from "lucide-react"
import {ArtControls, ArtMedia, ArtPreview, type ArtSettings} from "./art-media"
import type {ArtPiece} from "./catalog"

type Props = {
  piece: ArtPiece
  settings: ArtSettings
  change: (v: ArtSettings) => void
  close: () => void
}

export function ArtModal({piece, settings, change, close}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    const previous = document.body.style.overflow
    el.showModal()
    el.focus({preventScroll: true})
    document.body.style.overflow = "hidden"
    return () => { el.close(); document.body.style.overflow = previous }
  }, [])
  const href = piece.kind === "particles"
    ? `${piece.href}?shape=${settings.shape}&bg=${settings.bg}` : piece.href
  return <dialog ref={dialog} className="art-dialog" tabIndex={-1} aria-labelledby={piece.id}
    onCancel={e => {e.preventDefault(); close()}} onClick={e => {if (e.target === e.currentTarget) close()}}>
    <div className="art-stage">
      <header><h2 id={piece.id} data-tip={piece.hint}>{piece.title}</h2>
        {href && <a href={href} target="_blank" rel="noopener noreferrer"
          aria-label={`Open ${piece.title} standalone`} data-tip={href}><ArrowUpRight size={18}/></a>}
        <button aria-label="Close stage" data-tip="Return to the gallery" data-tip-touch="off" onClick={close}><X size={18}/></button>
      </header>
      <div className="art-stage-media">
        <ArtPreview piece={piece} settings={settings} eager/>
        <ArtMedia piece={piece} settings={settings} stage/>
      </div>
      <ArtControls piece={piece} settings={settings} change={change}/>
    </div>
  </dialog>
}
