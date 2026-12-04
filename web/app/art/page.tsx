"use client"

import {useEffect, useState} from "react"
import {ChevronLeft, ChevronRight} from "lucide-react"
import {Navigation} from "@/components/navigation"
import {PageWhy} from "@/components/page-why"
import {SiteFooter} from "@/components/site-footer"
import {ArtCard} from "@/components/art/art-card"
import {ArtModal} from "@/components/art/art-modal"
import {defaults, type ArtSettings} from "@/components/art/art-media"
import {ART_CATEGORIES, ART_PIECES, type ArtCategory, type ArtPiece} from "@/components/art/catalog"
import {logEvent} from "@/lib/log/client"
import "./art.css"

const featured = ART_PIECES.filter(p => p.featured)
const collections = ART_CATEGORIES.filter(c => c.id !== "all")
  .flatMap(c => {
    const items = ART_PIECES.filter(p => p.category === c.id)
    return Array.from({length: Math.ceil(items.length / 3)}, (_, i) => ({
      name: c.label, category: c.id, items: items.slice(i * 3, i * 3 + 3),
    }))
  })
const pages = [
  {name: "Featured", category: "all", items: featured},
  ...collections.map(g => ({...g, items: g.items.filter(p => !p.featured)})).filter(g => g.items.length),
]

export default function ArtPage() {
  const [category, setCategory] = useState<ArtCategory>("all")
  const [page, setPage] = useState(0)
  const [piece, setPiece] = useState<ArtPiece | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [settings, setSettings] = useState<ArtSettings>(defaults)
  const spreads = category === "all" ? pages : collections.filter(g => g.category === category)
  const spread = spreads[page] ?? spreads[0]

  useEffect(() => {
    function readAddress() {
      const target = ART_PIECES.find(p => p.id === window.location.hash.slice(1))
      setHovered(null)
      setPiece(target ?? null)
      if (target) {
        setCategory("all")
        setPage(pages.findIndex(g => g.items.includes(target)))
      }
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem("art-settings") ?? "null")
      if (saved && ["heart","lemniscate"].includes(saved.shape) &&
          ["blueprint","circuit","radar","oscilloscope","vector"].includes(saved.bg) &&
          Number.isInteger(saved.variant) && saved.variant >= 0 && saved.variant < 4) setSettings(saved)
    } catch {}
    readAddress()
    window.addEventListener("popstate", readAddress)
    window.addEventListener("hashchange", readAddress)
    return () => {window.removeEventListener("popstate", readAddress); window.removeEventListener("hashchange", readAddress)}
  }, [])

  function open(p: ArtPiece) {
    window.history.pushState({...window.history.state, artOpened: true}, "", "#" + p.id)
    setHovered(null)
    setPiece(p)
    logEvent("demo", {what: p.title, why: "stage opened"})
  }
  function close() {
    setPiece(null)
    if (window.history.state?.artOpened) window.history.back()
    else window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
    logEvent("demo", {what: piece?.title, why: "returned to gallery"})
  }
  function change(next: ArtSettings) {
    setSettings(next)
    try { sessionStorage.setItem("art-settings", JSON.stringify(next)) } catch {}
    logEvent("pick", {what: piece?.title ?? hovered ?? "Art", why: `${next.shape} · ${next.bg} · design ${next.variant + 1}`})
  }

  return <main className="min-h-screen bg-background"><Navigation/>
    <div className="art-gallery">
      <header className="art-heading"><h1>Art</h1><PageWhy page="art"/></header>
      <nav className="art-tabs" aria-label="Art collections">
        {ART_CATEGORIES.map(c => <button key={c.id} aria-pressed={c.id === category}
          data-tip={c.id === "all" ? `Browse all ${ART_PIECES.length} pieces` : `Browse ${c.label.toLowerCase()}`}
          onClick={() => {setCategory(c.id); setPage(0); setHovered(null)}}>{c.id === "studies" ? "Studies" : c.id === "worlds" ? "Worlds" : c.label}</button>)}
      </nav>
      <section aria-label={spread.name} className="art-collection">
        <header className="art-collection-head"><h2>{spread.name}</h2>
          {spreads.length > 1 && <div className="art-pager">
            <button aria-label="Previous pieces" disabled={page === 0} data-tip="Previous pieces" onClick={() => setPage(page - 1)}><ChevronLeft size={16}/></button>
            <span aria-live="polite">{page + 1} / {spreads.length}</span>
            <button aria-label="Next pieces" disabled={page + 1 >= spreads.length} data-tip="Next pieces" onClick={() => setPage(page + 1)}><ChevronRight size={16}/></button>
          </div>}
        </header>
        <div className="art-grid" data-count={spread.items.length}>
          {spread.items.map(p => <ArtCard key={p.id} piece={p} live={!piece && hovered === p.id}
            inStage={piece?.id === p.id} hover={setHovered} open={open} settings={settings} change={change}/>)}
        </div>
      </section>
      <details className="art-links"><summary data-tip="Site navigation and social links">Site links</summary><SiteFooter/></details>
    </div>
    {piece && <ArtModal piece={piece} settings={settings} change={change} close={close}/>}
  </main>
}
