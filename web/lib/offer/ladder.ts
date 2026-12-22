// The value ladder: Petr's own prices and words (writing-rules pass, 1 Dec 2026: every line traced to a quote).
// 100 / 1,000 / 10,000: his dictation 26 Oct 2026 («100 - oneshot. 1000 - mutliagent. 10000 - my personal attention»).
// All in francs, same numbers: his choice of 22 Dec 2026.
// What each costs: his pricing rule, a call on 9 Nov 2026. 500 CHF / hour: petrlavrov.com.
// Companion and websites: his tracks of 27 Nov 2026, published on his answer of 1 Dec 2026.
// No delivery times: he never gave any.

export const booking = {
  /** Stripe, 500 CHF. After payment it opens his calendar, https://calendar.app.google/EXZSvf6pPzS6i9AK8. */
  consultation: "https://buy.stripe.com/9B6cN56H03bsc4JeoZa3u02",
  casual: "https://calendar.app.google/hYsS8Tem8Ad1Mxir6",
  telegram: "https://t.me/petrlavrov",
  /** His DM: his channel's bio says «Contact -> @petr_lavrov». */
  dm: "https://t.me/petr_lavrov",
  email: "petrlavrov@calmmage.com",
} as const

/** His hour, 500 CHF (petrlavrov.com): every price line and tooltip that names it reads it from here. */
export const hourPrice = "500 CHF"

export type StepId = "free" | "oneshot" | "consultation" | "multiagent" | "personal"

export type LadderStep = {
  id: StepId
  price: string
  title: string
  what: string
  /** dont-shit-in-my-eyes «ONE LINERS»: the card line; `what` (his whole sentence) is its tooltip. */
  short?: string
  when?: string
  action: {label: string; href: string; external?: boolean}
}

export const ladder: LadderStep[] = [
  {
    id: "free",
    price: "Free",
    title: "Do it yourself",
    what: "The channel and the code on GitHub are open.",
    action: {label: "Read the channel", href: booking.telegram, external: true},
  },
  {
    id: "oneshot",
    price: "100 CHF",
    title: "One shot",
    what: "We take your specs, feed them to an agent, a couple of fixes, and that's it.",
    short: "Your specs, fed to an agent, a couple of fixes.",
    action: {label: "Send the task", href: "/contact?step=oneshot"},
  },
  {
    id: "consultation",
    price: `${hourPrice} / hour`,
    title: "Consultation",
    what: "LLM, automation, productivity. Software engineering, maths, physics.",
    short: "LLM, automation, productivity.",
    action: {label: "Book the hour", href: booking.consultation, external: true},
  },
  {
    id: "multiagent",
    price: "1,000 CHF",
    title: "Multi-agent",
    what: "I put all the materials into my agents and check that they made something good.",
    short: "My agents build it, I check it's good.",
    action: {label: "Send the task", href: "/contact?step=multiagent"},
  },
  {
    id: "personal",
    price: "10,000 CHF",
    title: "Personal attention",
    what: "I take your project and build it the same way I do my vibecoded projects for friends. Me live: on calls, on everything.",
    short: "Me live: on calls, on everything.",
    action: {label: "Start the talk", href: "/contact?step=personal"},
  },
]

export type Extra = {
  id: "companion" | "site"
  title: string
  price: string
  what: string
  tiers?: {price: string; label: string}[]
  action: {label: string; href: string}
}

/** Beside the ladder: a monthly companion and websites at three sizes. */
export const extras: Extra[] = [
  {
    id: "companion",
    title: "AI companion",
    price: "1,000 CHF / month",
    what: "Like a friend: a call once a week, any questions about AI. One demo / prototype / feature.",
    action: {label: "Start the talk", href: "/contact?step=companion"},
  },
  {
    id: "site",
    title: "A website",
    price: "from 500 CHF",
    what: "Say my massage therapist is giving me a massage. I can ask: do you have a website? Want one?",
    tiers: [
      {price: "500 CHF", label: "a site from one prompt"},
      {price: "2,000 CHF", label: "with tweaks to your wishes"},
      {price: "5,000 CHF", label: "a mega site"},
    ],
    action: {label: "Ask for a site", href: "/contact?step=site"},
  },
]

export const ladderRule = {
  en: "You can do all the same things for free. Here's the instruction, go do it yourself. You pay me to take away your headache.",
  ru: "Вы всё то же самое можете сделать бесплатно. Вот инструкция, иди делай сам. Вы платите мне, чтобы снять вашу головную боль.",
}
