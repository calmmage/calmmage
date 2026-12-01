// What a visitor can pick on the contact form, with what happens after, in his lines from the offer.
import {extras, ladder} from "./ladder"
import {services} from "./services"

// one place for each price and line: the ladder and its extras
const step = (id: string) => ladder.find((x) => x.id === id)!
const extra = (id: string) => extras.find((x) => x.id === id)!
const site = extra("site")

export const choices = [
  {id: "oneshot", title: "One shot", price: step("oneshot").price, next: step("oneshot").what},
  {id: "multiagent", title: "Multi-agent", price: step("multiagent").price, next: step("multiagent").what},
  {id: "personal", title: "Personal attention", price: step("personal").price, next: step("personal").what},
  {id: "companion", title: "AI companion", price: extra("companion").price, next: extra("companion").what},
  {id: "site", title: "A website", price: site.price, next: (site.tiers ?? []).map((t) => `${t.price}: ${t.label}`).join("\n")},
  {id: "workshop", title: "Lectures and workshops", price: "per team", next: services.find((x) => x.id === "workshop")!.line},
  {id: "unsure", title: "Not sure yet", price: "", next: "The offer starts from what you need, and the price from how much of me it needs."},
] as const

export type ChoiceId = (typeof choices)[number]["id"]
