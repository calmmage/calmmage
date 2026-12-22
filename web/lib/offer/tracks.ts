// One offer, grouped three ways. No new prices or claims: every option points at ladder.ts / services.ts.
// Tracks: his 27 Nov 2026 tracks that are live on the site (1 build for you, 4 companion, 2 workshops)
// plus the impulse-buy websites. Involvement: his 9 Nov 2026 rule «чем меньше вовлеченности тем дешевле».
// Leads: build = that rule; learn = his «ИИ созвон» format 3 (27 Nov 2026 note); site = his massage-therapist line.

import {extras, ladder, type StepId} from "./ladder"
import {services} from "./services"

export type Action = {label: string; href: string; external?: boolean}

export type OfferOption = {
  key: string
  price: string
  title: string
  what?: string
  short?: string
  when?: string
  action: Action
}

const step = (id: StepId): OfferOption => {
  const s = ladder.find((x) => x.id === id)!
  return {key: s.id, price: s.price, title: s.title, what: s.what, short: s.short, when: s.when, action: s.action}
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
  /** What you get, in his words; only where he said it. */
  get?: string
  /** Real cases that show it: state and how long it took, one click to the whole case. */
  proof: string[]
}

export const tracks: Track[] = [
  {
    id: "build",
    label: "I'll build it for you",
    hint: "100 · 1,000 · 10,000 CHF",
    lead: "If you want me there live, it's expensive. The less involvement, the cheaper.",
    options: [step("oneshot"), step("multiagent"), step("personal")],
    // His 25 Oct 2026 note: «… before the next call he gets repo + url + demo video».
    get: "repo + url + demo video",
    proof: ["habit-tracker", "orchestrator", "146-recovery"],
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
    proof: ["146-platform", "kids-games", "calm-games"],
  },
  {
    id: "learn",
    label: "AI calls, lectures, workshops",
    hint: "500 CHF / h · 1,000 CHF / month · per team",
    lead: "I show you a lot: an overview of today's AI tech for what you ask. Or I point you to the right specialists.",
    options: [
      step("consultation"),
      {key: "companion", price: companion.price, title: companion.title, what: companion.what, short: "A call once a week, any questions about AI.", action: companion.action},
      {
        key: "workshop",
        price: workshop.price,
        title: workshop.title,
        what: workshop.line,
        short: "Already run several: for programmers, for business people.",
        action: workshop.action,
      },
    ],
    proof: ["direction-check", "yandex-workshop", "python-course"],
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
