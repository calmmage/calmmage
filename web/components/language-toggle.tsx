"use client"

import Link from "next/link"
import {cn} from "@/lib/utils"
import {aboutHref, type Locale} from "@/lib/i18n"

export function LanguageToggle({
  locale,
  className,
  tip,
}: {
  locale: Locale
  className?: string
  /** what the other language opens (only About is in both) */
  tip?: string
}) {
  return (
    <div className={cn("flex items-center gap-1 font-mono text-xs tracking-wide", className)}>
      <Link
        href={aboutHref("en")}
        hrefLang="en"
        aria-current={locale === "en" ? "true" : undefined}
        data-tip="About, in English"
        className={cn(
          "rounded px-1.5 py-0.5 transition-colors",
          locale === "en"
            ? "text-foreground"
            : "text-muted-foreground hover:text-primary",
        )}
      >
        EN
      </Link>
      <span className="text-muted-foreground/40">/</span>
      <Link
        href={aboutHref("ru")}
        hrefLang="ru"
        aria-current={locale === "ru" ? "true" : undefined}
        data-tip={tip ?? "Обо мне, по-русски"}
        className={cn(
          "rounded px-1.5 py-0.5 transition-colors",
          locale === "ru"
            ? "text-foreground"
            : "text-muted-foreground hover:text-primary",
        )}
      >
        RU
      </Link>
    </div>
  )
}
