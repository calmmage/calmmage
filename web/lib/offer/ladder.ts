// The value ladder: Petr's own prices and words.
// $100 / $1,000 / $10,000 tiers: his brief, 27 Oct 2026. 500 CHF / hour: live on petrlavrov.com.
// Companion and websites: his notes of 27 Nov 2026, published on his answer of 1 Dec 2026.

export const booking = {
  consultation: "https://calendar.app.google/EXZSvf6pPzS6i9AK8",
  casual: "https://calendar.app.google/hYsS8Tem8Ad1Mxir6",
  telegram: "https://t.me/petrlavrov",
  email: "petrlavrov@calmmage.com",
} as const

export type StepId = "free" | "oneshot" | "consultation" | "multiagent" | "personal"

export type LadderStep = {
  id: StepId
  price: string
  title: string
  what: string
  when: string
  action: {label: string; href: string; external?: boolean}
}

export const ladder: LadderStep[] = [
  {
    id: "free",
    price: "Free",
    title: "Do it yourself",
    what: "What I use is public: the channel where I show the tools, the code on GitHub, the bots. Take it and go.",
    when: "Today",
    action: {label: "Read the channel", href: booking.telegram, external: true},
  },
  {
    id: "oneshot",
    price: "$100",
    title: "One shot",
    what: "One agent, one pass over your task. A working result plus a screenshot walkthrough of what it does.",
    when: "Within 24 h",
    action: {label: "Send the task", href: "/contact?step=oneshot"},
  },
  {
    id: "consultation",
    price: "500 CHF / hour",
    title: "Consultation",
    what: "One hour on your case. LLMs, automation, productivity. Engineering, maths, physics.",
    when: "Next free slot",
    action: {label: "Book the hour", href: booking.consultation, external: true},
  },
  {
    id: "multiagent",
    price: "$1,000",
    title: "Multi-agent",
    what: "My orchestrated setup: several agents build, review and test in isolated worktrees. I review the result before you see it.",
    when: "Within a week",
    action: {label: "Send the task", href: "/contact?step=multiagent"},
  },
  {
    id: "personal",
    price: "$10,000",
    title: "Personal attention",
    what: "I take your project the way I take projects for friends: vision call, build, demo, hand-over and a month of fixes.",
    when: "Weeks, agreed up front",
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
    price: "$1,000 / month",
    what: "Like a friend who knows AI: a call every week, any question about AI, and one demo, prototype or feature.",
    action: {label: "Start the talk", href: "/contact?step=companion"},
  },
  {
    id: "site",
    title: "A website",
    price: "from 500 CHF",
    what: "For your practice, studio or project. You say what it is for; agents build it, I check it.",
    tiers: [
      {price: "500 CHF", label: "from one prompt"},
      {price: "2,000 CHF", label: "with your changes"},
      {price: "5,000 CHF", label: "a big site"},
    ],
    action: {label: "Ask for a site", href: "/contact?step=site"},
  },
]

export const ladderRule = {
  en: "You can do all of this yourself for free. Here are the instructions, go do it. You pay me to take the headache away.",
  ru: "Вы всё то же самое можете сделать бесплатно. Вот инструкция, иди делай сам. Вы платите мне, чтобы снять вашу головную боль.",
}

export const honesty =
  "I have never produced a measured production saving for a client. Every claim here is what was built and what people said."
