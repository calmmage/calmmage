import type {ServiceId} from "./services"

export type Case = {
  id: string
  date: string // YYYY-MM
  title: string
  for: string
  built: string
  hard?: string
  outcome?: string
  quote?: string
  gloss?: string // English line for a Russian quote
  by?: string
  live?: string
  /** Open-source repo: the case page offers its setup prompt for your own agent. */
  repo?: string
  services: ServiceId[]
  /** The outcome at a glance: a state a visitor reads in 1–2 words, colour by tone. */
  state: {label: string; tone: CaseTone}
  /** How long, ask → outcome. Only where a source says it (trajectory 07 full answer, 1 Dec 2026). */
  took?: string
  /** A screenshot of the live thing at /work/<id>.jpg. */
  shot?: boolean
}

export type CaseTone = "live" | "done" | "taught" | "negative"
