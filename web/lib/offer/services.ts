// Services, how working with Petr goes, real objections. Source: offering data, 27 Oct 2026.

export type ServiceId = "consulting" | "agent-setup" | "turnkey" | "companion" | "site" | "workshop"

export type Service = {
  id: ServiceId
  title: string
  price: string
  line: string
  get: string[]
  action: {label: string; href: string; external?: boolean}
}

export const services: Service[] = [
  {
    id: "consulting",
    title: "Consultation",
    price: "500 CHF / hour",
    line: "LLMs, automation, productivity. Engineering, maths, physics.",
    get: [
      "An hour on your case, not a tool tour",
      "Spec frameworks, multi-agent orchestration, model choice",
      "A direction check when frameworks drown you",
    ],
    action: {label: "Book the hour", href: "https://calendar.app.google/EXZSvf6pPzS6i9AK8", external: true},
  },
  {
    id: "agent-setup",
    title: "Agent setup",
    price: "from $100",
    line: "I set up Claude Code, skills and a Telegram bot the way I run mine.",
    get: [
      "$100: one agent, one pass, result within 24 h",
      "$1,000: several agents build and test, I review, within a week",
      "Deliveries come from a bot in your own chat",
    ],
    action: {label: "Send the task", href: "/contact?step=oneshot"},
  },
  {
    id: "turnkey",
    title: "Project под ключ",
    price: "from $10,000",
    line: "A project built for you the way I build them for friends.",
    get: [
      "Vision call, build, demo, hand-over",
      "A month of fixes after hand-over",
      "Timeline agreed up front",
    ],
    action: {label: "Start the talk", href: "/contact?step=personal"},
  },
  {
    id: "companion",
    title: "AI companion",
    price: "$1,000 / month",
    line: "Like a friend who knows AI, on call every week.",
    get: ["A call every week", "Any question about AI", "One demo, prototype or feature"],
    action: {label: "Start the talk", href: "/contact?step=companion"},
  },
  {
    id: "site",
    title: "A website",
    price: "500 · 2,000 · 5,000 CHF",
    line: "For your practice, studio or project.",
    get: ["500 CHF: a site from one prompt", "2,000 CHF: with your changes", "5,000 CHF: a big site"],
    action: {label: "Ask for a site", href: "/contact?step=site"},
  },
  {
    id: "workshop",
    title: "Team workshop",
    price: "half day",
    line: "Your team leaves with agents running on their own repos.",
    get: [
      "Hands-on, on your code, not slides",
      "For developers or for leadership",
      "Price agreed per team",
    ],
    action: {label: "Ask about a date", href: "/contact?step=workshop"},
  },
]

export const howItWorks = [
  {
    title: "Call",
    text: "A recorded call. I show what I built for someone else, live; we pin down your task.",
  },
  {
    title: "Agents build",
    text: "After the call everything goes to my agents. I check that they made something good.",
  },
  {
    title: "Three things back",
    text: "The repository. The link where it runs. A video: what you asked versus what was built.",
  },
]

export const objections = [
  {
    q: "Думаю, я не потяну финансово твои услуги",
    gloss: "I don't think I can afford your services.",
    a: "The one-shot tier is $100. And everything I use is public: you can do it yourself for free.",
  },
  {
    q: "Нихуя не понял, но очень интересно",
    gloss: "Understood nothing, but very interesting.",
    a: "One sentence then: you describe the task, my agents build it, you get a link and a video.",
  },
  {
    q: "Классная пирамида услуг, но без конкретной цели не очень полезна",
    gloss: "Nice pyramid of services, but without a concrete goal it's not much use.",
    a: "That is why I ask for your task first and name the price last.",
  },
  {
    q: "А можно это как-то настроить не с твоего аккаунта, а то это жутко",
    gloss: "Can this be set up not from your account? It's creepy.",
    a: "Deliveries come from a bot, in your own group, never from my personal account.",
  },
]
