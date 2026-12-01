// text-visual-cues (node 11, 1 Dec 2026): which words stand out in each line, so a page scans in seconds.
// Phrases are cut from his lines as they are; nothing is reworded. Keys: step / service / objection ids.
import type {LucideIcon} from "lucide-react"
import {Bot, BotMessageSquare, Globe, GraduationCap, Hammer, Handshake, MessagesSquare, Presentation, UserRound, Users} from "lucide-react"
import type {StepId} from "./ladder"
import type {ServiceId} from "./services"
import type {Track} from "./tracks"

export const ruleBold = ["You pay me to take away your headache."]

export const trackIcon: Record<Track["id"], LucideIcon> = {build: Hammer, site: Globe, learn: GraduationCap}

/** The build lead: the rule that sets the price. */
export const leadBold: Record<Track["id"], string[]> = {
  build: ["The less involvement, the cheaper."],
  site: ["do you have a website? Want one?"],
  learn: ["an overview of today's AI tech for what you ask"],
}

/** Per option on the landing and the contact form: the phrase that says what you get. */
export const stepBold: Partial<Record<StepId | "companion" | "workshop" | "unsure", string[]>> = {
  oneshot: ["feed them to an agent", "fed to an agent"],
  multiagent: ["check that they made something good", "I check it's good"],
  personal: ["Me live: on calls, on everything.", "Me live:"],
  consultation: ["LLM, automation, productivity."],
  companion: ["a call once a week", "One demo / prototype / feature.", "A call once a week"],
  workshop: ["for programmers, for business people"],
  unsure: ["the price from how much of me it needs"],
}

/** Who does the work at each step: one agent → my agents → me. Same icon on the landing and the services page. */
export const stepIcon: Partial<Record<StepId | "companion" | "workshop", LucideIcon>> = {
  oneshot: Bot,
  multiagent: BotMessageSquare,
  personal: UserRound,
  consultation: MessagesSquare,
  companion: Handshake,
  workshop: Presentation,
}

/** How much of him a step takes, 1–3: his rule «the less involvement, the cheaper». */
export const involvement: Partial<Record<StepId, 1 | 2 | 3>> = {oneshot: 1, multiagent: 2, personal: 3}
export const involvementLabel = {1: "One agent", 2: "My agents, checked by me", 3: "Me, on your project"} as const

export const serviceIcon: Record<ServiceId, LucideIcon> = {
  consulting: MessagesSquare,
  "agent-setup": Bot,
  turnkey: UserRound,
  companion: Handshake,
  site: Globe,
  workshop: Users,
}

export const serviceBold: Record<ServiceId, string[]> = {
  consulting: ["LLM, automation, productivity."],
  "agent-setup": ["Mine is set up amazingly and it flies"],
  turnkey: ["the same way I do my vibecoded projects for friends"],
  companion: ["a call once a week", "One demo / prototype / feature.", "A call once a week"],
  site: ["do you have a website? Want one?"],
  workshop: ["I've already run several on AI"],
}

/** Case outcomes said in words: the part that is the result. Numbers are bold on their own. */
export const outcomeBold = [
  "accepted by Apple",
  "from one to five",
  "Friends use it",
  "The top reaction",
  "asked to keep working together",
  "now ships code himself",
  "Started as a low-code developer",
  "hired as technical expert",
  "actually paid through",
  "A resounding success",
  "write to thank me",
  "inspired her",
  "thank me and stay in contact",
]

/** Objections: the answer's first words carry it. */
export const answerBold = ["One shot is $100.", "Or free", "the price from how much of me it needs", "The bot should write as itself."]

/** Reviews: the words that carry each one (a phrase applies only to the review that contains it). */
export const reviewBold = [
  "everything that happens at the very frontier",
  "This is expensive, but it's worth it.",
  "I completely changed my view of working with AI.",
]
