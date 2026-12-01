// Phone navigation (craft:mobile-navigation). Petr, 23 Nov 2026: «We have screens inside the app» · «We can scroll left
// and right to go between those screens» · «a list of all pages in the same order as they are in the app. The default
// page is in the middle and it has a star … The current page is highlighted. There is search or you can just click and
// jump to a specific page.» The order below is the app order: swipe, menu and search all read it.
import type {LucideIcon} from "lucide-react"
import {BriefcaseBusiness, FlaskConical, FolderKanban, House, Newspaper, Palette, Send, UserRound} from "lucide-react"
import {DEMOS} from "@/components/demoscene/catalog"
import {cases, shortTitle} from "@/lib/offer/cases"
import {copy, localizedHref, type Locale} from "@/lib/i18n"

export type ScreenKey = "art" | "blog" | "lab" | "about" | "home" | "services" | "work" | "contact"

export type Screen = {key: ScreenKey; href: string; Icon: LucideIcon}

/** Home in the middle: the personal side to the left, the way to a paid task to the right (Services → Cases → Contact). */
export const SCREENS: Screen[] = [
  {key: "art", href: "/art", Icon: Palette},
  {key: "blog", href: "/blog", Icon: Newspaper},
  {key: "lab", href: "/lab", Icon: FlaskConical},
  {key: "about", href: "/about", Icon: UserRound},
  {key: "home", href: "/", Icon: House},
  {key: "services", href: "/services", Icon: BriefcaseBusiness},
  {key: "work", href: "/work", Icon: FolderKanban},
  {key: "contact", href: "/contact", Icon: Send},
]

export const HOME: ScreenKey = "home"

const extra: Record<Locale, {home: string; lab: string; labTip: string}> = {
  en: {home: "Home", lab: "Lab", labTip: `The demoscene lab: ${DEMOS.length} realtime backgrounds, each a different technique`},
  ru: {home: "Главная", lab: "Лаборатория", labTip: `Демосцена: ${DEMOS.length} фонов в реальном времени`},
}

export function screenTitle(key: ScreenKey, locale: Locale): string {
  if (key === "home" || key === "lab") return extra[locale][key]
  return copy[locale].nav[key]
}

export function screenTip(key: ScreenKey, locale: Locale): string {
  if (key === "lab") return extra[locale].labTip
  return copy[locale].navTip[key]
}

export const screenHref = (s: Screen, locale: Locale) => localizedHref(s.href, locale)

/** A page inside a screen: one case, one lab piece. Searchable; the menu shows it under its screen once opened. */
export type SubPage = {parent: ScreenKey; href: string; title: string; tip: string}

export const SUBPAGES: SubPage[] = [
  ...cases.map((c) => ({parent: "work" as const, href: `/work/${c.id}`, title: shortTitle(c), tip: c.title})),
  ...DEMOS.map((d) => ({parent: "lab" as const, href: `/lab/${d.slug}`, title: d.title, tip: d.line})),
]

/** Where a path sits: its screen, and the sub-page when it is one. null: outside the app order (404, previews). */
export function locate(pathname: string): {screen: Screen; sub?: SubPage} | null {
  const path = pathname.replace(/^\/ru(?=\/|$)/, "") || "/"
  const sub = SUBPAGES.find((p) => p.href === path)
  if (sub) return {screen: SCREENS.find((s) => s.key === sub.parent)!, sub}
  const screen = SCREENS.find((s) => s.href === path)
  return screen ? {screen} : null
}

export type Neighbour = {href: string; title: string; tip: string; Icon: LucideIcon}

/**
 * The pages a swipe goes to. Screens: their neighbours in app order. Cases: the previous and next case.
 * Lab pieces take drags themselves, so they have none. `prev` is to the left (drag right), `next` to the right.
 */
export function neighbours(pathname: string, locale: Locale): {prev?: Neighbour; next?: Neighbour} {
  const at = locate(pathname)
  if (!at) return {}
  if (at.sub) {
    if (at.sub.parent !== "work") return {}
    const list = SUBPAGES.filter((p) => p.parent === "work")
    const i = list.indexOf(at.sub)
    const of = (p?: SubPage): Neighbour | undefined => p && {href: p.href, title: p.title, tip: p.tip, Icon: at.screen.Icon}
    return {prev: of(list[i - 1]), next: of(list[i + 1])}
  }
  const i = SCREENS.indexOf(at.screen)
  const of = (s?: Screen): Neighbour | undefined =>
    s && {href: screenHref(s, locale), title: screenTitle(s.key, locale), tip: screenTip(s.key, locale), Icon: s.Icon}
  return {prev: of(SCREENS[i - 1]), next: of(SCREENS[i + 1])}
}
