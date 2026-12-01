// What people said, not tied to one case. Roles only, no names.
// service: the one the quote speaks to, so each review leads somewhere (actionable-signals, node 08).

import type {ServiceId} from "./services"

/** short: the strong part, shown at rest (dont-shit-in-my-eyes «ONE LINERS»); the whole quote is its tooltip. */
export type Quote = {text: string; gloss?: string; short?: string; by: string; service?: ServiceId}

export const quotes: Quote[] = [
  {
    text: "Ты видишь на самом деле всё, что происходит на самом переднем крае",
    gloss: "You actually see everything that happens at the very frontier.",
    by: "Venture investor, London",
    service: "consulting",
  },
  {
    text: "If you learn to set it up for ordinary people, I love you. This is expensive, but it's worth it.",
    short: "This is expensive, but it's worth it.",
    by: "Brother, after I set up agents for our parents remotely",
    service: "agent-setup",
  },
  {
    text: "Вы — крутой специалист, и было очень ценно наблюдать за тем, как вы мыслите и подходите к работе. Я вообще пересмотрела взгляд на работу с ИИ",
    gloss: "Watching how you think and work was valuable. I completely changed my view of working with AI.",
    short: "I completely changed my view of working with AI.",
    by: "Project collaborator",
    service: "consulting",
  },
  {
    text: "Вот хочу новый AI-проект сделать, кого поставить? Ну, Петю, давай спросим у него.",
    gloss: "I want to do a new AI project, who do we put on it? Petya. Let's ask him.",
    by: "Friend, on a group call",
  },
  {
    text: "It was really nice working with you and thank you for all the tips and hours spent on learning Taskflow!",
    by: "Program Manager, Google Zurich",
  },
]
