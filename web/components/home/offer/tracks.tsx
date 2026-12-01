"use client"

import {useState} from "react"
import {freeStep, tracks, type Track} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"
import {ActionButton, arrowChoice, OfferHeading, ServicesLink} from "./shared"
import {ProofStrip} from "./proof-strip"
import {TryPrompt} from "@/components/try-prompt"
import {freeTry} from "@/lib/offer/actions"

/** B) Offer by what you need: three tracks, one open at a time, the free route under them. */
export function OfferTracks() {
  const [open, setOpen] = useState<Track["id"]>("build")
  const track = tracks.find((t) => t.id === open)!
  const at = tracks.indexOf(track)
  return (
    <section id="offer" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-12 pt-20 md:py-28">
      <OfferHeading />

      <div
        role="tablist"
        aria-label="Services"
        onKeyDown={(e) => arrowChoice(e, at, tracks.length, (i) => setOpen(tracks[i].id))}
        className="mt-10 flex flex-wrap gap-2"
      >
        {tracks.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`track-${t.id}`}
            aria-selected={t.id === open}
            aria-controls="track-panel"
            tabIndex={t.id === open ? 0 : -1}
            onClick={() => setOpen(t.id)}
            className={cn(
              "flex min-h-11 flex-col items-start justify-center rounded-2xl border px-5 py-2 text-left text-sm font-medium transition-colors",
              t.id === open
                ? "border-primary bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            <span>{t.label}</span>
            <span className={cn("text-xs font-normal", t.id === open ? "text-primary/80" : "text-muted-foreground/80")}>
              {t.hint}
            </span>
          </button>
        ))}
      </div>

      <div id="track-panel" role="tabpanel" aria-labelledby={`track-${open}`} className="mt-6">
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">{track.lead}</p>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          {track.options.map((o, i) => (
            <li
              key={o.key}
              className={cn(
                "flex bg-background",
                o.what ? "flex-col p-6" : "items-baseline justify-between gap-4 px-6 py-4 md:flex-col md:justify-start md:gap-0 md:p-6",
              )}
            >
              <p className={cn("font-semibold tracking-tight text-foreground", o.what ? "text-3xl" : "text-2xl md:text-3xl")}>
                {o.price}
              </p>
              <h3 className={cn("font-medium text-foreground", o.what ? "mt-1" : "md:mt-1")}>{o.title}</h3>
              {o.what && <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{o.what}</p>}
              {o.when && <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">{o.when}</p>}
              {!track.action && (
                <ActionButton action={o.action} strong={i === 0 && !o.action.external} className="mt-4" />
              )}
            </li>
          ))}
        </ul>
        {track.action && <ActionButton action={track.action} strong className="mt-4 h-12 px-7" />}
        <ProofStrip track={track} />
      </div>

      <div className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">{freeStep.price}:</span>{" "}
          {freeStep.what}{" "}
          <a
            href={freeStep.action.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            {freeStep.action.label} ↗
          </a>
        </p>
        <TryPrompt repo={freeTry.repo} summary={`Try one in your agent: ${freeTry.name}, ${freeTry.what}`} />
      </div>

      <ServicesLink />
    </section>
  )
}
