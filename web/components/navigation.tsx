"use client"

import {useState} from "react"
import Link from "next/link"
import {usePathname} from "next/navigation"
import {LanguageToggle} from "@/components/language-toggle"
import {copy, localeFromPath, localizedHref, navItems, type Locale} from "@/lib/i18n"
import {cn} from "@/lib/utils"

export function Navigation({locale}: {locale?: Locale}) {
  const pathname = usePathname()
  const resolvedLocale = locale ?? localeFromPath(pathname)
  const labels = copy[resolvedLocale].nav
  const tips = copy[resolvedLocale].navTip
  const [open, setOpen] = useState(false)

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/" || pathname === "/ru"
    }
    if (href === "/about") {
      return pathname === "/about" || pathname === "/ru/about"
    }
    return pathname.startsWith(href)
  }

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-border",
        open ? "bottom-0 bg-background md:bottom-auto" : "bg-background/80",
      )}
    >
      <div className="max-w-6xl mx-auto px-5 md:px-6">
        <div className="flex h-12 items-center justify-between">
          <Link href="/" data-tip={tips.home} className="text-lg font-mono font-bold text-foreground hover:text-primary transition-colors">
            {"<dev />"}
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={localizedHref(item.href, resolvedLocale)}
                data-tip={tips[item.key]}
                className={cn(
                  "text-sm font-medium transition-colors duration-100",
                  // design-code «Key action in sight»: Contact is the one action every page exists for
                  item.key === "contact"
                    ? "-my-1 rounded-md border border-primary/50 px-3 py-1 text-primary hover:bg-primary hover:text-primary-foreground"
                    : isActive(item.href) ? "text-primary" : "text-muted-foreground hover:text-primary",
                )}
              >
                {labels[item.key]}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle locale={resolvedLocale} tip={tips.lang} />
            <Link
              href={localizedHref("/contact", resolvedLocale)}
              data-tip={tips.contact}
              className="md:hidden rounded-md border border-primary/50 px-2.5 py-1 text-sm font-medium text-primary"
            >
              {labels.contact}
            </Link>
            <button
              type="button"
              className="md:hidden p-2 text-muted-foreground hover:text-primary transition-colors"
              aria-label={open ? "Close menu" : "Menu"}
              data-tip={open ? "Close menu" : "All pages: Services, Cases, About, Art, Blog, Lab"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={open ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"}/>
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden flex flex-col border-t border-border pt-2">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={localizedHref(item.href, resolvedLocale)}
                onClick={() => setOpen(false)}
                className={cn(
                  "py-3 text-base font-medium transition-colors hover:text-primary",
                  isActive(item.href) ? "text-primary" : "text-muted-foreground",
                )}
              >
                {labels[item.key]}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
