"use client"

import Link from "next/link"
import {usePathname} from "next/navigation"
import {House} from "lucide-react"
import {copy, localeFromPath} from "@/lib/i18n"
import {cn} from "@/lib/utils"

/** Home in one tap, next to the menu, on every page but Home. Petr, 27 Nov 2026: «Add "home" button in top right corner, not only menu». */
export function HomeButton({className, tone = "site"}: {className?: string; tone?: "site" | "stage"}) {
  const pathname = usePathname()
  if (pathname === "/") return null
  const locale = localeFromPath(pathname)
  return (
    <Link
      href="/"
      aria-label={locale === "ru" ? "Главная" : "Home"}
      data-tip={copy[locale].navTip.home}
      data-tip-touch="off"
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors",
        tone === "stage" ? "border border-white/25 bg-black/30 text-white/85 backdrop-blur hover:border-white/60" : "text-muted-foreground hover:text-primary",
        className,
      )}
    >
      <House className="h-[18px] w-[18px]" aria-hidden />
    </Link>
  )
}
