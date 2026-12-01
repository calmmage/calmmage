"use client"

import {useState} from "react"
import {freeStep, tracks, type Track} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"
import {ActionButton, arrowChoice, OfferHeading, ServicesLink} from "./shared"
import {ProofStrip} from "./proof-strip"
import {TryPrompt} from "@/components/try-prompt"
import {freeTry} from "@/lib/offer/actions"
import {Gift} from "lucide-react"
import {Cue} from "@/components/cue"
import {involvement, involvementLabel, stepBold, stepIcon, trackIcon} from "@/lib/offer/cues"
import {actionTip} from "@/lib/offer/tips"
import {useLook} from "../look"

/** B) Offer by what you need: three tracks, one open at a time, the free route under them. */
export function OfferTracks() {
  const [open, setOpen] = useState<Track["id"]>("build")
  const track = tracks.find((t) => t.id === open)!
  const at = tracks.indexOf(track)
  // next: no lone «All 6 services» button at the end any more, so the offer ends on the free line without its empty tail
  const tight = useLook() === "next"
  return (
    <section id="offer" className={cn("mx-auto max-w-6xl scroll-mt-16 px-5 py-10 md:px-6 md:py-14", tight && "pb-4 md:pb-4")}>
      <OfferHeading />

      <div
        role="tablist"
        aria-label="Services"
        onKeyDown={(e) => arrowChoice(e, at, tracks.length, (i) => setOpen(tracks[i].id))}
        className="mt-6 flex flex-wrap gap-2"
      >
        {tracks.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`track-${t.id}`}
            aria-selected={t.id === open}
            aria-controls="track-panel"
            tabIndex={t.id === open ? 0 : -1}
            data-tip={t.lead}
            onClick={() => setOpen(t.id)}
            className={cn(
              "flex min-h-11 flex-col items-start justify-center rounded-lg border px-3.5 py-1.5 text-left text-sm font-medium transition-colors duration-100",
              t.id === open
                ? "border-primary bg-primary/15 text-primary"
                : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              <TrackIcon id={t.id} />
              {t.label}
            </span>
            <span className={cn("text-xs font-normal", t.id === open ? "text-primary/80" : "text-muted-foreground/80")}>
              {t.hint}
            </span>
          </button>
        ))}
      </div>

      <div id="track-panel" role="tabpanel" aria-labelledby={`track-${open}`} className="mt-4">
        {/* tooltips-hover: the track's lead line lives in its tab's tooltip; the three cards say the rest together */}
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {track.options.map((o, i) => (
            <li
              key={o.key}
              className={cn(
                "flex bg-background",
                o.what ? "flex-col p-5" : "items-baseline justify-between gap-4 px-5 py-3 md:flex-col md:justify-start md:gap-0 md:p-5",
              )}
            >
              <p className="text-2xl font-semibold tracking-tight text-foreground">{o.price}</p>
              <h3 className={cn("inline-flex items-center gap-2 font-medium text-foreground", o.what ? "mt-1" : "md:mt-1")}>
                <OptionIcon k={o.key} />
                {o.title}
              </h3>
              <Involvement k={o.key} />
              {o.what && (
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  <Cue text={o.what} bold={stepBold[o.key as keyof typeof stepBold]} />
                </p>
              )}
              {o.when && <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">{o.when}</p>}
              {!track.action && (
                <ActionButton action={o.action} strong={i === 0 && !o.action.external} className="mt-4" />
              )}
            </li>
          ))}
        </ul>
        {track.action && <ActionButton action={track.action} strong className="mt-4" />}
        <ProofStrip track={track} />
      </div>

      <div className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        <p>
          <Gift className="mr-1.5 inline h-4 w-4 -translate-y-px text-primary" aria-hidden />
          <span className="font-semibold text-foreground">{freeStep.price}:</span>{" "}
          {freeStep.what}{" "}
          <a
            href={freeStep.action.href}
            target="_blank"
            rel="noopener noreferrer"
            data-tip={actionTip(freeStep.action)}
            className="font-medium text-primary hover:underline"
          >
            {freeStep.action.label} ↗
          </a>
        </p>
        <TryPrompt repo={freeTry.repo} summary="Try one in your agent" tip={`${freeTry.name}: ${freeTry.what}\nA prompt for your own agent: it sets this up for you, free`} />
      </div>

      <ServicesLink />
    </section>
  )
}

function TrackIcon({id}: {id: Track["id"]}) {
  const Icon = trackIcon[id]
  return <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
}

function OptionIcon({k}: {k: string}) {
  const Icon = stepIcon[k as keyof typeof stepIcon]
  return Icon ? <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden /> : null
}

/** How much of him the option takes: three bars, filled by his rule «the less involvement, the cheaper»; its words on hover. */
function Involvement({k}: {k: string}) {
  const n = involvement[k as keyof typeof involvement]
  if (!n) return null
  return (
    <p
      className="-my-1 mt-0.5 inline-flex w-max items-center py-1.5"
      data-tip={`How much of me: ${involvementLabel[n].toLowerCase()}. The less involvement, the cheaper.`}
      aria-label={`How much of me: ${involvementLabel[n]}`}
    >
      <span className="inline-flex gap-0.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1.5 w-4 rounded-full", i <= n ? "bg-primary" : "bg-foreground/15")} />
        ))}
      </span>
    </p>
  )
}
