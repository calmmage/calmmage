// What a visitor can pick on the contact form, with what happens after, in his lines from the offer.
import {extras, ladder} from "./ladder"
import {services} from "./services"

const said = (id: string) => ladder.find((x) => x.id === id)?.what ?? ""
const site = extras.find((x) => x.id === "site")!

export const choices = [
  {id: "oneshot", title: "One shot", price: "$100", next: said("oneshot")},
  {id: "multiagent", title: "Multi-agent", price: "$1,000", next: said("multiagent")},
  {id: "personal", title: "Personal attention", price: "$10,000", next: said("personal")},
  {id: "companion", title: "AI companion", price: "$1,000 / month", next: extras.find((x) => x.id === "companion")!.what},
  {id: "site", title: "A website", price: "from 500 CHF", next: (site.tiers ?? []).map((t) => `${t.price}: ${t.label}`).join("\n")},
  {id: "workshop", title: "Lectures and workshops", price: "per team", next: services.find((x) => x.id === "workshop")!.line},
  {id: "unsure", title: "Not sure yet", price: "", next: "The offer starts from what you need, and the price from how much of me it needs."},
] as const

export type ChoiceId = (typeof choices)[number]["id"]
