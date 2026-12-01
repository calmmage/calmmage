export const locales = ["en", "ru"] as const
export type Locale = (typeof locales)[number]

export type NavKey = "services" | "work" | "contact" | "blog" | "art" | "about"

export type LifeIconKey =
  | "reading"
  | "poetry"
  | "travel"
  | "vipassana"
  | "mountaineering"
  | "swimming"
  | "beatsaber"
  | "juggling"
  | "yoga"

export const navItems: {key: NavKey; href: string}[] = [
  {key: "services", href: "/services"},
  {key: "work", href: "/work"},
  {key: "about", href: "/about"},
  {key: "art", href: "/art"},
  {key: "blog", href: "/blog"},
  {key: "contact", href: "/contact"},
]

type LifeItem = {
  icon: LifeIconKey
  label: string
  href?: string
}

type Copy = {
  name: string
  identity: string
  bio: string[]
  bookChat: string
  journeyTitle: string
  companies: string
  cities: string
  fields: string
  projectsTitle: string
  projects: {label: string; href: string; blurb: string}[]
  lifeTitle: string
  life: LifeItem[]
  nav: Record<NavKey, string>
  ogTitle: string
  ogDescription: string
}

export const copy: Record<Locale, Copy> = {
  en: {
    name: "Petr Lavrov",
    identity: "33 · Zurich · Superlinear",
    bio: [
      "Husband, Father, Son, Brother, Friend.",
      "Engineer, Experimenter, Mentor, Student.",
      "Looking for deep meaningful connections",
      "with people who have energy, wisdom, and drive.",
    ],
    bookChat: "Book a chat",
    journeyTitle: "Journey",
    companies: "Superlinear (BlankFactor) ← Magic Leap ← Google ← Luxoft ← Yandex ← WorldQuant ← МГУ",
    cities: "Zurich ← Moscow ← Perm",
    fields: "LLMs ← AR ← SWE ← Finance ← Mathematics ← Physics",
    projectsTitle: "Projects & Writing",
    projects: [
      {
        label: "Constellations",
        href: "https://constellations.calmmage.com/",
        blurb: "Interactive constellation visualizations",
      },
      {
        label: "t.me/petrlavrov",
        href: "https://t.me/petrlavrov",
        blurb: "AI tools I use, what I build, and life in between",
      },
      {
        label: "github.com/calmmage",
        href: "https://github.com/calmmage",
        blurb: "Code, bots and experiments",
      },
      {
        label: "petrlavrov.com",
        href: "https://petrlavrov.com",
        blurb: "Paid consultation 500 CHF / 1 hour",
      },
    ],
    lifeTitle: "Life",
    life: [
      {icon: "reading", label: "Reading"},
      {icon: "poetry", label: "Poetry"},
      {
        icon: "travel",
        label: "Travel & photography",
        href: "https://www.instagram.com/beware.life_is_awesome/",
      },
      {
        icon: "vipassana",
        label: "Vipassana",
        href: "https://internationalmeditationcentre.org/",
      },
      {icon: "mountaineering", label: "Mountaineering"},
      {icon: "swimming", label: "Swimming"},
      {
        icon: "beatsaber",
        label: "Beat Saber",
        href: "https://youtu.be/Rl65iVOV12U",
      },
      {icon: "juggling", label: "Juggling"},
      {icon: "yoga", label: "Yoga23"},
    ],
    nav: {
      services: "Services",
      work: "Cases",
      contact: "Contact",
      blog: "Blog",
      art: "Art",
      about: "About",
    },
    ogTitle: "Petr Lavrov",
    ogDescription: "We make it just work. For you. You say what you want → my agents build it → you get repo + url + demo video.",
  },
  ru: {
    name: "Петр Лавров",
    identity: "33 · Цюрих · Superlinear",
    bio: [
      "Муж, отец, сын, брат, друг.",
      "Инженер, экспериментатор, наставник, студент.",
      "Ищу глубокие осмысленные связи",
      "с людьми, у которых есть энергия, мудрость и драйв.",
    ],
    bookChat: "Записаться на разговор",
    journeyTitle: "Путь",
    companies: "Superlinear (BlankFactor) ← Magic Leap ← Google ← Luxoft ← Yandex ← WorldQuant ← МГУ",
    cities: "Цюрих ← Москва ← Пермь",
    fields: "LLMs ← AR ← SWE ← Finance ← Mathematics ← Physics",
    projectsTitle: "Проекты и тексты",
    projects: [
      {
        label: "Constellations",
        href: "https://constellations.calmmage.com/",
        blurb: "Интерактивные визуализации созвездий",
      },
      {
        label: "t.me/petrlavrov",
        href: "https://t.me/petrlavrov",
        blurb: "ИИ-инструменты, что я с ними строю, и жизнь между делом",
      },
      {
        label: "github.com/calmmage",
        href: "https://github.com/calmmage",
        blurb: "Код, боты и эксперименты",
      },
      {
        label: "petrlavrov.com",
        href: "https://petrlavrov.com",
        blurb: "Поработать со мной",
      },
    ],
    lifeTitle: "Жизнь",
    life: [
      {icon: "reading", label: "Чтение"},
      {icon: "poetry", label: "Поэзия"},
      {
        icon: "travel",
        label: "Путешествия и фотография",
        href: "https://www.instagram.com/beware.life_is_awesome/",
      },
      {
        icon: "vipassana",
        label: "Випассана",
        href: "https://internationalmeditationcentre.org/",
      },
      {icon: "mountaineering", label: "Альпинизм"},
      {icon: "swimming", label: "Плавание"},
      {
        icon: "beatsaber",
        label: "Beat Saber",
        href: "https://youtu.be/Rl65iVOV12U",
      },
      {icon: "juggling", label: "Жонглирование"},
      {icon: "yoga", label: "Yoga23"},
    ],
    nav: {
      services: "Услуги",
      work: "Кейсы",
      contact: "Связаться",
      blog: "Блог",
      art: "Арт",
      about: "Обо мне",
    },
    ogTitle: "Петр Лавров",
    ogDescription: "Инженер в Цюрихе · Superlinear. Записаться на разговор.",
  },
}

export function localeFromPath(pathname: string | null | undefined): Locale {
  return pathname?.startsWith("/ru") ? "ru" : "en"
}

export function localizedHref(href: string, locale: Locale): string {
  if (href === "/about") {
    return locale === "ru" ? "/ru/about" : "/about"
  }
  return href
}

export function aboutHref(locale: Locale): string {
  return locale === "ru" ? "/ru/about" : "/about"
}
