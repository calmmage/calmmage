"use client"

import {useEffect, useMemo, useRef, useState} from "react"
import Link from "next/link"
import {usePathname} from "next/navigation"
import {Menu, Search, Star, X} from "lucide-react"
import {LanguageToggle} from "@/components/language-toggle"
import {copy, localeFromPath, type Locale} from "@/lib/i18n"
import {HOME, SCREENS, SUBPAGES, locate, screenHref, screenTip, screenTitle, type SubPage} from "@/lib/screens"
import {cn} from "@/lib/utils"
import {useRecentSubPages} from "./recent"

type Row = {href: string; title: string; tip: string; Icon?: React.ComponentType<{className?: string}>; home?: boolean; sub?: boolean; parent?: string}

/**
 * The menu button (craft:mobile-navigation): every page in app order with its icon, a star on Home (the default page,
 * in the middle), the current page highlighted, search over every page incl. each case and lab piece, tap to jump.
 * Cases and lab pieces opened last show under their page («pages opened last, listed in app order»).
 */
export function ScreenMenu({className, tone = "site"}: {className?: string; tone?: "site" | "stage"}) {
  const pathname = usePathname()
  const locale = localeFromPath(pathname)
  const [open, setOpen] = useState(false)
  // basic-visual-decency 2.2: the menu leaves faster than it came (90 ms vs 140 ms), never in one frame
  const [shown, setShown] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const at = locate(pathname)
  const recent = useRecentSubPages(at?.sub)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (open) return setShown(true)
    const t = window.setTimeout(() => setShown(false), 90)
    return () => window.clearTimeout(t)
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", away, true)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("pointerdown", away, true)
      document.removeEventListener("keydown", esc)
    }
  }, [open])

  const label = locale === "ru" ? "Все страницы" : "All pages"
  return (
    <div ref={box} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={open ? (locale === "ru" ? "Закрыть меню" : "Close menu") : label}
        data-tip={`${label}: ${SCREENS.map((s) => screenTitle(s.key, locale)).join(" · ")}`}
        data-tip-touch="off"
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors",
          tone === "stage" ? "border border-white/25 bg-black/30 text-white/85 backdrop-blur hover:border-white/60" : "text-muted-foreground hover:text-primary",
          open && "text-primary",
        )}
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>
      {shown && <Panel closing={!open} locale={locale} pathname={pathname} recent={recent} current={at?.sub?.href ?? (at ? screenHref(at.screen, locale) : pathname)} />}
    </div>
  )
}

function Panel({closing, locale, pathname, recent, current}: {closing: boolean; locale: Locale; pathname: string; recent: SubPage[]; current: string}) {
  const [query, setQuery] = useState("")
  const list = useRef<HTMLDivElement>(null)
  const ru = locale === "ru"

  const rows = useMemo<Row[]>(() => {
    const words = query.trim().toLowerCase()
    const screenRow = (key: (typeof SCREENS)[number]["key"]): Row => {
      const s = SCREENS.find((x) => x.key === key)!
      return {href: screenHref(s, locale), title: screenTitle(key, locale), tip: screenTip(key, locale), Icon: s.Icon, home: key === HOME}
    }
    const subRow = (p: SubPage): Row => ({href: p.href, title: p.title, tip: p.tip, sub: true, parent: screenTitle(p.parent, locale)})
    if (words) {
      const all = SCREENS.flatMap((s) => [screenRow(s.key), ...SUBPAGES.filter((p) => p.parent === s.key).map(subRow)])
      return all.filter((r) => `${r.title} ${r.tip} ${r.parent ?? ""}`.toLowerCase().includes(words))
    }
    return SCREENS.flatMap((s) => [screenRow(s.key), ...recent.filter((p) => p.parent === s.key).map(subRow)])
  }, [query, locale, recent])

  // open on the current page, in view
  useEffect(() => {
    list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({block: "nearest"})
    if (window.matchMedia("(hover: hover)").matches) list.current?.parentElement?.querySelector("input")?.focus()
  }, [])

  return (
    <div
      role="dialog"
      aria-label={ru ? "Все страницы" : "All pages"}
      className={cn(
        "absolute right-0 top-[calc(100%+8px)] z-[60] origin-top-right w-[min(280px,calc(100vw-24px))] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-[0_12px_40px_oklch(0_0_0/0.6)]",
        closing ? "pointer-events-none motion-safe:animate-[menu-out_90ms_var(--e-out)_forwards] motion-reduce:opacity-0" : "motion-safe:animate-[menu-in_140ms_var(--e-out)]",
      )}
    >
      <label className="flex h-11 items-center gap-2 border-b border-border px-3.5 text-sm">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && rows[0]) list.current?.querySelector<HTMLAnchorElement>("a")?.click()
          }}
          type="search"
          enterKeyHint="go"
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={ru ? "Поиск: страница, кейс, демо" : "Search: page, case, demo"}
          className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground/70 md:text-sm"
        />
      </label>
      <div ref={list} className="max-h-[min(62svh,440px)] overflow-y-auto overscroll-contain py-1">
        {rows.map((r) => (
          <MenuRow key={r.href} row={r} current={r.href === current} searching={!!query.trim()} ru={ru} />
        ))}
        {rows.length === 0 && <p className="px-3.5 py-3 text-sm text-muted-foreground">{ru ? "Нет такой страницы" : "No page"}</p>}
      </div>
      <div className="flex items-center justify-between border-t border-border px-3.5 py-2 text-xs text-muted-foreground">
        <span>{pathname.startsWith("/ru") ? "Язык" : "Language"}</span>
        <LanguageToggle locale={locale} tip={copy[locale].navTip.lang} />
      </div>
    </div>
  )
}

function MenuRow({row, current, searching, ru}: {row: Row; current: boolean; searching: boolean; ru: boolean}) {
  const {Icon} = row
  return (
    <Link
      href={row.href}
      aria-current={current ? "page" : undefined}
      aria-label={row.home ? `${row.title}, ${ru ? "главная" : "default page"}` : undefined}
      data-tip={row.tip}
      data-tip-touch="off"
      className={cn(
        "flex h-11 items-center gap-3 px-3.5 text-[15px] transition-colors",
        row.sub && !searching && "h-9 pl-11 text-sm",
        current ? "bg-primary/15 font-semibold text-primary" : "text-foreground/90 hover:bg-muted active:bg-muted",
      )}
    >
      {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden /> : searching ? <span className="w-[18px] shrink-0" /> : null}
      <span className="min-w-0 flex-1 truncate">
        {row.title}
        {searching && row.parent ? <span className="ml-1.5 text-xs font-normal text-muted-foreground">{row.parent}</span> : null}
      </span>
      {row.home && <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden />}
    </Link>
  )
}
