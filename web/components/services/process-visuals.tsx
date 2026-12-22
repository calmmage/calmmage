import Link from "next/link"
import {caseById} from "@/lib/offer/cases"
import {PhoneFold} from "./phone-fold"

/** Marks on the real /contact form (captured by trajectory node 09's `form_shot.py`; re-shot by node 10 after the form put the task first, and by node 16 after the choices were grouped, and on 22 Dec 2026 for prices in francs): positions in % of each crop.
 * 1–3 sit at the right end of the three field labels, the ring goes round the two send buttons. */
const shots = {
  laptop: {w: 1480, h: 1192, marks: [{x: 15.4, y: 4.1}, {x: 9.7, y: 27.9}, {x: 68.4, y: 27.9}], ring: {left: 2.2, top: 74.5, right: 38.6, bottom: 81.2}},
  phone: {w: 748, h: 1952, marks: [{x: 29.4, y: 2.1}, {x: 18.2, y: 17.1}, {x: 37.5, y: 26.1}], ring: {left: 3.2, top: 73.0, right: 96.8, bottom: 82.8}},
} as const

function Marked({tag, className}: {tag: keyof typeof shots; className: string}) {
  const s = shots[tag]
  const pad = 1.4
  return (
    <div className={`relative ${className}`}>
      <img src={`/services/your-task-${tag}.webp`} width={s.w / 2} height={s.h / 2} alt="The Contact page with the three lines filled in and the two send buttons" className="block h-auto w-full" loading="lazy" />
      {s.marks.map((m, i) => (
        <span key={i} aria-hidden className="absolute grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-pen font-mono text-xs font-semibold text-background shadow-[0_0_0_3px_var(--background)]" style={{left: `calc(${m.x}% + 8px)`, top: `${m.y}%`}}>
          {i + 1}
        </span>
      ))}
      <span aria-hidden className="absolute rounded-xl border-2 border-pen" style={{left: `${s.ring.left - pad}%`, top: `${s.ring.top - pad}%`, width: `${s.ring.right - s.ring.left + 2 * pad}%`, height: `${s.ring.bottom - s.ring.top + 2 * pad}%`}}>
        <span className="absolute -top-3 right-3 rounded bg-background px-2 text-xs font-medium leading-6 text-pen">press one</span>
      </span>
    </div>
  )
}

/** What you do now: the real form, marked. Phone gets its own phone-width capture so the text stays readable. */
export function TaskShot() {
  return (
    <figure>
      {/* The picture of the form opens the form: on a phone it fills a whole screen, which then still leads somewhere. */}
      <div className="lift overflow-hidden rounded-lg border border-border bg-background">
        <Link href="/contact" className="block" aria-label="Open the Contact page" data-tip="The Contact page, filled in from a case. Click: open it">
          <Marked tag="laptop" className="hidden md:block" />
        </Link>
        <PhoneFold label="Whole form">
          <Link href="/contact" className="block" aria-label="Open the Contact page" data-tip="The Contact page, filled in from a case. Click: open it">
            <Marked tag="phone" className="" />
          </Link>
        </PhoneFold>
      </div>
    </figure>
  )
}

const frame = "aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-card"
const anim = `@media (prefers-reduced-motion: no-preference){
.pv-rec{animation:pv-blink .5s steps(2,start) 4}
.pv-wave{animation:pv-slide .9s cubic-bezier(.23,1,.32,1) both}
.pv-bar{transform-box:fill-box;transform-origin:left;animation:pv-grow .7s cubic-bezier(.23,1,.32,1) both}
.pv-bar.b2{animation-delay:.1s}.pv-bar.b3{animation-delay:.2s}
.pv-check{transform-box:fill-box;transform-origin:center;animation:pv-pop .25s cubic-bezier(.23,1,.32,1) .75s both}}
@keyframes pv-blink{to{opacity:.25}}
@keyframes pv-slide{from{transform:translateX(0)}to{transform:translateX(-62.8px)}}
@keyframes pv-grow{from{transform:scaleX(.08)}to{transform:scaleX(1)}}
@keyframes pv-pop{from{opacity:.25;transform:scale(.92)}to{opacity:1;transform:none}}`

const label = {fontSize: 11, fontFamily: "var(--font-geist-mono)", fill: "var(--muted-foreground)"}

/** One-shot illustrations (basic-visual-decency 2.4): each plays once when it comes into view (`PlayInView`), then rests.
 * The wave moves exactly one period (2π/0.8 × 8 px), so its last frame matches its first. */

/** 1 · Call: a recorded call, me showing a live demo on the shared screen. An illustration, not a screenshot. */
export function CallVisual() {
  const wave = Array.from({length: 40}, (_, i) => `${i * 8},${34 + Math.sin(i * 0.8) * 16}`).join(" ")
  return (
    <svg viewBox="0 0 320 200" className={frame} role="img" aria-label="A recorded call: a live demo on the shared screen, you and me on the side">
      <style>{anim}</style>
      <circle className="pv-rec" cx="20" cy="18" r="5" fill="oklch(0.65 0.22 25)" />
      <text x="31" y="22" style={{...label, fill: "var(--foreground)"}}>REC</text>
      <rect x="12" y="34" width="208" height="152" rx="6" fill="var(--background)" stroke="var(--border)" />
      <text x="22" y="54" style={label}>live demo</text>
      <svg x="22" y="70" width="188" height="100" viewBox="0 0 188 70">
        <polyline className="pv-wave" points={wave} fill="none" stroke="var(--primary)" strokeWidth="2.5" />
      </svg>
      {[["You", 34], ["Petr", 112]].map(([who, y]) => (
        <g key={who}>
          <rect x="230" y={y} width="78" height="70" rx="6" fill="var(--background)" stroke="var(--border)" />
          <circle cx="269" cy={(y as number) + 30} r="14" fill="var(--secondary)" />
          <text x="269" y={(y as number) + 62} textAnchor="middle" style={label}>{who}</text>
        </g>
      ))}
    </svg>
  )
}

/** 2 · Agents build: the call's materials go to several agents; I check what they made. An illustration. */
export function AgentsVisual() {
  const inputs = ["call.rec", "links", "task"]
  return (
    <svg viewBox="0 0 320 200" className={frame} role="img" aria-label="The call recording, links and the task go to three agents; I check the result">
      <style>{anim}</style>
      {inputs.map((t, i) => (
        <g key={t}>
          <rect x="12" y={36 + i * 50} width="72" height="28" rx="5" fill="var(--background)" stroke="var(--border)" />
          <text x="48" y={54 + i * 50} textAnchor="middle" style={{...label, fill: "var(--foreground)"}}>{t}</text>
          <path d={`M84 ${50 + i * 50} L116 ${50 + i * 50}`} stroke="var(--border)" strokeWidth="1.5" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <text x="120" y={44 + i * 50} style={label}>agent {i + 1}</text>
          <rect x="120" y={52 + i * 50} width="120" height="8" rx="4" fill="var(--secondary)" />
          <rect className={`pv-bar b${i + 1}`} x="120" y={52 + i * 50} width="120" height="8" rx="4" fill="var(--primary)" />
          <path d={`M246 ${56 + i * 50} L262 100`} stroke="var(--border)" strokeWidth="1.5" />
        </g>
      ))}
      <g className="pv-check">
        <circle cx="286" cy="100" r="22" fill="none" stroke="var(--pen)" strokeWidth="2.5" />
        <path d="M276 100 l7 7 l13 -14" fill="none" stroke="var(--pen)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="286" y="140" textAnchor="middle" style={{...label, fill: "var(--pen)"}}>I check</text>
      </g>
    </svg>
  )
}

/** 3 · What you get: a real case, what was asked beside what got made. */
export function ResultVisual() {
  const c = caseById("orchestrator")
  if (!c) return null
  return (
    <Link href={`/work/${c.id}`} className={`group relative block ${frame}`} aria-label={`${c.title}: what was asked and what got made`} data-tip={`${c.title}\n${c.outcome ?? ""}\nClick: the whole case`}>
      <img src={`/work/${c.id}.jpg`} alt="" width={1280} height={800} loading="lazy" className="h-full w-full object-cover object-top opacity-80 transition-opacity group-hover:opacity-100" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/95 to-transparent px-3 pb-2.5 pt-8 text-xs leading-snug">
        <span className="block text-muted-foreground">
          <span className="text-pen">Asked:</span> «{c.gloss}»
        </span>
        <span className="mt-1 block text-foreground">
          <span className="text-pen">Got:</span> {c.live?.replace(/^https?:\/\//, "")} →
        </span>
      </span>
    </Link>
  )
}
