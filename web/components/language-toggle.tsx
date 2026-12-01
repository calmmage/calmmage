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
      <Lang code="en" here={locale === "en"} tip="About, in English" />
      <span className="text-muted-foreground/40">/</span>
      <Lang code="ru" here={locale === "ru"} tip={tip ?? "Обо мне, по-русски"} />
    </div>
  )
}

/** The language you are in is plain text: clicking it should not take you to another page. */
function Lang({code, here, tip}: {code: Locale; here: boolean; tip: string}) {
  const label = code.toUpperCase()
  if (here) return <span aria-current="true" data-tip={code === "ru" ? "Вы читаете по-русски" : "You are reading in English"} className="rounded px-1.5 py-0.5 text-foreground">{label}</span>
  return (
    <Link href={aboutHref(code)} hrefLang={code} data-tip={tip} className="rounded px-1.5 py-0.5 text-muted-foreground transition-colors hover:text-primary">
      {label}
    </Link>
  )
}
