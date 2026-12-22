// Services, how working with Petr goes, real objections. Every line is his, translated where he said it in Russian:
// consulting = petrlavrov.com + his «ИИ созвон. Три варианта на выбор» (27 Nov 2026 note); agent setup = to a friend,
// 19 Oct 2026; turnkey = dictation 26 Oct 2026 + pricing rule 9 Nov 2026; companion, sites = his tracks 27 Nov 2026;
// workshops = his old note in «Все мои идеи продуктов»; how it goes = his friends format, 18–24 Oct 2026.
// Bullets only where they add meaning (writing-rules: «as much as is useful», not three each).

import {booking, extras, ladder} from "./ladder"

const hour = ladder.find((x) => x.id === "consultation")!
const siteTiers = extras.find((x) => x.id === "site")!.tiers ?? []

export type ServiceId = "consulting" | "agent-setup" | "turnkey" | "companion" | "site" | "workshop"

export type Service = {
  id: ServiceId
  title: string
  price: string
  line: string
  /** dont-shit-in-my-eyes «ONE LINERS»: shown at rest where `line` runs past two lines on a phone; `line` is its tooltip. */
  short?: string
  get: string[]
  action: {label: string; href: string; external?: boolean}
}

export const services: Service[] = [
  {
    id: "consulting",
    title: "Consultation",
    price: hour.price,
    line: "LLM, automation, productivity. Software engineering, maths, physics.",
    get: [
      "We look at your specific cases and help you build them, improve them or find a solution",
      "An abstract idea, a fantasy: you describe it to me → a prototype",
      "I show you a lot: an overview of today's AI tech for what you ask. Or I point you to the right specialists",
    ],
    action: {label: "Book the hour", href: booking.consultation, external: true},
  },
  {
    id: "agent-setup",
    title: "Agent setup",
    price: "from 100 CHF",
    line: "I want to set up AI things for people. Mine is set up amazingly and it flies, and lots of people have theirs half set up or haven't even started.",
    short: "I want to set up AI things for people. Mine is set up amazingly and it flies.",
    get: [
      "100 CHF, one shot: we take your specs, feed them to an agent, a couple of fixes, and that's it",
      "1,000 CHF, multi-agent: my personal agentic setup, the way it goes below",
    ],
    action: {label: "Send the task", href: "/contact?step=oneshot"},
  },
  {
    id: "turnkey",
    title: "Project под ключ",
    price: "from 10,000 CHF",
    line: "I take your project and build it the same way I do my vibecoded projects for friends.",
    get: ["My personal attention: me live, on calls, on everything"],
    action: {label: "Start the talk", href: "/contact?step=personal"},
  },
  {
    id: "companion",
    title: "AI companion",
    price: "1,000 CHF / month",
    line: "Like a friend: a call once a week, any questions about AI. One demo / prototype / feature.",
    get: [],
    action: {label: "Start the talk", href: "/contact?step=companion"},
  },
  {
    id: "site",
    title: "A website",
    price: "500 · 2,000 · 5,000 CHF",
    line: "Say my massage therapist is giving me a massage. I can ask: do you have a website? Want one?",
    get: siteTiers.map((t) => `${t.price}: ${t.label}`),
    action: {label: "Ask for a site", href: "/contact?step=site"},
  },
  {
    id: "workshop",
    title: "Lectures and workshops",
    price: "Per team",
    line: "I've already run several on AI, one-off, on different topics: for programmers, for business people…",
    get: [],
    action: {label: "Ask about a date", href: "/contact?step=workshop"},
  },
]

/** What the visitor does right now, before any step (explaining: «What do I need to do?» comes first).
 * The three lines are the form's own field names; «Nothing is sent until you press send» is the form's own line. */
export const yourMove = {
  now: "Write me your task. Three lines, on the Contact page:",
  lines: ["What you want", "By when", "What you have now"],
  /** The two buttons by their names on the form, then what appears. */
  press: {buttons: ["Open the email", "Send in Telegram"], then: "It opens filled in. Nothing is sent until you press send."},
  action: {label: "Write the task", href: "/contact"},
}

export type ProcessStep = {
  who: "Together" | "Me + agents" | "You get"
  title: string
  text: string
  /** What the visitor does during this step. */
  you: string
  /** Evidence or a shortcut, with its link. */
  more?: {lead: string; links: {label: string; href: string; external?: boolean}[]}
}

/** His friends format (18–24 Oct 2026): call → agents build → repo + url + video. Titles and texts are his. */
export const howItWorks: ProcessStep[] = [
  {
    who: "Together",
    title: "Call",
    text: "A call, recorded. I show you something I've made: live demo, hand-off. On your project or on a separate one.",
    you: "Bring what you have: links, files, a screenshot.",
    more: {lead: "Only a consultation?", links: [{label: "Book the hour yourself", href: booking.consultation, external: true}]},
  },
  {
    who: "Me + agents",
    title: "Agents build",
    text: "After the call I put all the materials into my agents and check that they made something good.",
    you: "Nothing. You wait.",
    more: {
      lead: "How long it took in real cases:",
      links: [
        {label: "Habit tracker 14 h", href: "/work/habit-tracker"},
        {label: "Work orchestrator 5 days", href: "/work/orchestrator"},
      ],
    },
  },
  {
    who: "You get",
    title: "Repo + url + demo video",
    text: "The video: what you asked for versus what got made.",
    // «before the next call he gets repo + url + demo video»: his 25 Oct 2026 note. «a couple of fixes»: his one-shot line.
    you: "It comes before the next call. Open the link, watch the video, write what to fix: a couple of fixes.",
  },
]

export const objections = [
  {
    q: "Думаю, я не потяну финансово твои услуги",
    gloss: "I don't think I can afford your services.",
    a: "One shot is 100 CHF. Or free: you can do all the same things yourself.",
    action: {label: "Send a 100 CHF task", href: "/contact?step=oneshot"},
  },
  {
    q: "Классная пирамида услуг, но без конкретной цели не очень полезна",
    gloss: "Nice pyramid of services, but without a concrete goal it's not much use.",
    a: "So the offer starts from what you need, and the price from how much of me it needs.",
    action: {label: "Write what you need", href: "/contact?step=unsure"},
  },
  {
    q: "А можно это как-то настроить не с твоего аккаунта, а то это жутко",
    gloss: "Can this be set up not from your account? It's creepy.",
    a: "That was by accident. The bot should write as itself.",
    action: {label: "Save-as bot", href: "/work/save-as-bot"},
  },
]
