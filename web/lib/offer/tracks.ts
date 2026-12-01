// One offer, grouped three ways. No new prices or claims: every option points at ladder.ts / services.ts.
// Tracks: his 27 Nov 2026 tracks that are live on the site (1 build for you, 4 companion, 2 workshops)
// plus the impulse-buy websites. Involvement: his 9 Nov 2026 rule «чем меньше вовлечённости, тем дешевле».

import {extras, ladder, type StepId} from "./ladder"
import {services} from "./services"

export type Action = {label: string; href: string; external?: boolean}

export type OfferOption = {
  key: string
  price: string
  title: string
  what?: string
  when?: string
  action: Action
}

const step = (id: StepId): OfferOption => {
  const s = ladder.find((x) => x.id === id)!
  return {key: s.id, price: s.price, title: s.title, what: s.what, when: s.when, action: s.action}
}

const companion = extras.find((x) => x.id === "companion")!
const site = extras.find((x) => x.id === "site")!
const workshop = services.find((x) => x.id === "workshop")!

export const freeStep = step("free")

export type Track = {
  id: "build" | "site" | "learn"
  label: string
  /** Prices on the chip, so a closed track still shows what it costs. */
  hint: string
  lead: string
  /** One button under the options when they all lead to the same place. */
  action?: Action
  options: OfferOption[]
}

export const tracks: Track[] = [
  {
    id: "build",
    label: "Build it for me",
    hint: "$100 · $1,000 · $10,000",
    lead: "You tell me the task. The price depends on how much of me it needs.",
    options: [step("oneshot"), step("multiagent"), step("personal")],
  },
  {
    id: "site",
    label: "A website",
    hint: "500 · 2,000 · 5,000 CHF",
    lead: site.what,
    action: site.action,
    options: (site.tiers ?? []).map((t) => ({
      key: `site-${t.price}`,
      price: t.price,
      title: t.label.charAt(0).toUpperCase() + t.label.slice(1),
      action: site.action,
    })),
  },
  {
    id: "learn",
    label: "Learn and keep up",
    hint: "by the hour, month or team",
    lead: "For you or your team: AI explained on your own case.",
    options: [
      step("consultation"),
      {key: "companion", price: companion.price, title: companion.title, what: companion.what, action: companion.action},
      {
        key: "workshop",
        price: workshop.price.charAt(0).toUpperCase() + workshop.price.slice(1),
        title: workshop.title,
        what: workshop.line,
        when: "Price agreed per team",
        action: workshop.action,
      },
    ],
  },
]

/** The ladder read as one dial: who does the work at each step. */
export const involvement: {who: string; option: OfferOption}[] = [
  {who: "You", option: step("free")},
  {who: "One agent", option: step("oneshot")},
  {who: "Me, one hour", option: step("consultation")},
  {who: "My agents, checked by me", option: step("multiagent")},
  {who: "Me, on your project", option: step("personal")},
]

export const sideOffers: OfferOption[] = [
  {key: "companion", price: companion.price, title: companion.title, what: companion.what, action: companion.action},
  {
    key: "site",
    price: (site.tiers ?? []).map((t) => t.price.replace(" CHF", "")).join(" · ") + " CHF",
    title: site.title,
    what: site.what,
    action: site.action,
  },
]
