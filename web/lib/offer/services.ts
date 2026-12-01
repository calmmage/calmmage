// Services, how working with Petr goes, real objections. Every line is his, translated where he said it in Russian:
// consulting = petrlavrov.com + his «ИИ созвон. Три варианта на выбор» (27 Nov 2026 note); agent setup = to a friend,
// 19 Oct 2026; turnkey = dictation 26 Oct 2026 + pricing rule 9 Nov 2026; companion, sites = his tracks 27 Nov 2026;
// workshops = his old note in «Все мои идеи продуктов»; how it goes = his friends format, 18–24 Oct 2026.
// Bullets only where they add meaning (writing-rules: «as much as is useful», not three each).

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
    line: "LLM, automation, productivity. Software engineering, maths, physics.",
    get: [
      "We look at your specific cases and help you build them, improve them or find a solution",
      "An abstract idea, a fantasy: you describe it to me → a prototype",
      "I show you a lot: an overview of today's AI tech for what you ask. Or I point you to the right specialists",
    ],
    action: {label: "Book the hour", href: "https://calendar.app.google/EXZSvf6pPzS6i9AK8", external: true},
  },
  {
    id: "agent-setup",
    title: "Agent setup",
    price: "from $100",
    line: "I want to set up AI things for people. Mine is set up amazingly and it flies, and lots of people have theirs half set up or haven't even started.",
    get: [
      "$100, one shot: we take your specs, feed them to an agent, a couple of fixes, and that's it",
      "$1,000, multi-agent: I put all the materials into my agents and check that they made something good",
    ],
    action: {label: "Send the task", href: "/contact?step=oneshot"},
  },
  {
    id: "turnkey",
    title: "Project под ключ",
    price: "from $10,000",
    line: "I take your project and build it the same way I do my vibecoded projects for friends.",
    get: ["My personal attention: me live, on calls, on everything"],
    action: {label: "Start the talk", href: "/contact?step=personal"},
  },
  {
    id: "companion",
    title: "AI companion",
    price: "$1,000 / month",
    line: "Like a friend: a call once a week, any questions about AI. One demo / prototype / feature.",
    get: [],
    action: {label: "Start the talk", href: "/contact?step=companion"},
  },
  {
    id: "site",
    title: "A website",
    price: "500 · 2,000 · 5,000 CHF",
    line: "Say my massage therapist is giving me a massage. I can ask: do you have a website? Want one?",
    get: ["500 CHF: a site from one prompt", "2,000 CHF: with tweaks to your wishes", "5,000 CHF: a mega site"],
    action: {label: "Ask for a site", href: "/contact?step=site"},
  },
  {
    id: "workshop",
    title: "Lectures and workshops",
    price: "Per team",
    line: "On AI. I've already run a few, one-off, on different topics: for programmers, for business people…",
    get: [],
    action: {label: "Ask about a date", href: "/contact?step=workshop"},
  },
]

export const howItWorks = [
  {
    title: "Call",
    text: "A call, recorded. I show you something I've made: live demo, hand-off. On your project or on a separate one.",
  },
  {
    title: "Agents build",
    text: "After the call I put all the materials into my agents and check that they made something good.",
  },
  {
    title: "Three things back",
    text: "A link to the repository. A link to the deployment. A demo video: what you asked for versus what got made.",
  },
]

export const objections = [
  {
    q: "Думаю, я не потяну финансово твои услуги",
    gloss: "I don't think I can afford your services.",
    a: "One shot is $100. Or free: you can do all the same things yourself.",
  },
  {
    q: "Нихуя не понял, но очень интересно",
    gloss: "Understood nothing, but very interesting.",
    a: "You say what you want → my agents build it → you get repo + url + demo video.",
  },
  {
    q: "Классная пирамида услуг, но без конкретной цели не очень полезна",
    gloss: "Nice pyramid of services, but without a concrete goal it's not much use.",
    a: "So the offer starts from what you need, and the price from how much of me it needs.",
  },
  {
    q: "А можно это как-то настроить не с твоего аккаунта, а то это жутко",
    gloss: "Can this be set up not from your account? It's creepy.",
    a: "That was by accident. The bot should write as itself.",
  },
]
