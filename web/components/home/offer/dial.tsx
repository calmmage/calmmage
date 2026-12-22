"use client"

import {useState} from "react"
import {involvement, sideOffers} from "@/lib/offer/tracks"
import {cn} from "@/lib/utils"
import {ActionButton, arrowChoice, OfferHeading, PayButtons} from "./shared"

/** C) Offer as one dial: how much of me the work needs, from you alone to me on your project. */
export function OfferDial() {
  const [at, setAt] = useState(1)
  const {who, option} = involvement[at]
  const last = involvement.length - 1
  return (
    <section id="offer" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-12 pt-20 md:py-28">
      <OfferHeading />

      <p className="mt-10 text-sm font-medium text-foreground">How much of me does it need?</p>
      <div className="relative mt-6">
        <div className="absolute inset-x-[10%] top-[22px] h-px bg-border" aria-hidden />
        <div
          className="absolute left-[10%] top-[21px] h-[3px] w-[80%] origin-left rounded-full bg-primary transition-transform duration-200 ease-out"
          style={{transform: `scaleX(${at / last})`}}
          aria-hidden
        />
        <div
          role="radiogroup"
          aria-label="How much of me does it need?"
          onKeyDown={(e) => arrowChoice(e, at, involvement.length, setAt)}
          className="relative grid grid-cols-5"
        >
          {involvement.map((s, i) => (
            <button
              key={s.option.key}
              role="radio"
              aria-checked={i === at}
              tabIndex={i === at ? 0 : -1}
              onClick={() => setAt(i)}
              className="group flex flex-col items-center gap-2 px-1 pb-1 text-center"
            >
              <span
                className={cn(
                  "grid size-11 place-items-center rounded-full border-2 transition-colors",
                  i === at
                    ? "border-primary bg-primary"
                    : i < at
                      ? "border-primary bg-background"
                      : "border-border bg-background group-hover:border-foreground/40",
                )}
              >
                <span className={cn("size-2 rounded-full", i === at ? "bg-primary-foreground" : "bg-transparent")} />
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[13px] font-semibold leading-tight sm:text-sm md:text-base",
                  i === at ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                )}
              >
                {s.option.price.replace(" / hour", "/h")}
              </span>
              <span className="hidden text-xs leading-snug text-muted-foreground md:block">{s.who}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 rounded-xl border border-border p-6 md:grid-cols-[1fr_auto] md:items-end md:p-8">
        <div>
          <p className="text-xs uppercase tracking-wider text-primary">{who}</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-foreground">{option.price}</p>
          <h3 className="mt-1 text-lg font-medium text-foreground">{option.title}</h3>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{option.what}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          {option.when && <p className="text-xs uppercase tracking-wider text-muted-foreground">{option.when}</p>}
          <ActionButton action={option.action} strong className="h-11 px-5 md:h-10" />
          <PayButtons id={option.key} />
        </div>
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {sideOffers.map((o) => (
          <li key={o.key} className="flex flex-col gap-3 rounded-xl border border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-foreground">
                {o.title} <span className="ml-1 text-muted-foreground">· {o.price}</span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{o.what}</p>
            </div>
            <ActionButton action={o.action} className="shrink-0 self-start sm:self-auto" />
          </li>
        ))}
      </ul>

    </section>
  )
}
