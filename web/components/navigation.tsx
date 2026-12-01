"use client"

import Link from "next/link"
import {usePathname} from "next/navigation"
import {LanguageToggle} from "@/components/language-toggle"
import {HomeButton} from "@/components/nav/home-button"
import {ScreenMenu} from "@/components/nav/screen-menu"
import {copy, localeFromPath, localizedHref, navItems, type Locale} from "@/lib/i18n"
import {cn} from "@/lib/utils"

export function Navigation({locale}: {locale?: Locale}) {
  const pathname = usePathname()
  const resolvedLocale = locale ?? localeFromPath(pathname)
  const labels = copy[resolvedLocale].nav
  const tips = copy[resolvedLocale].navTip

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
      className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-md"
    >
      <div className="max-w-6xl mx-auto px-5 md:px-6">
        <div className="flex h-12 items-center justify-between">
          <Link href="/" data-tip={tips.home} className="text-lg font-mono font-bold text-foreground hover:text-primary transition-colors">
            {"<dev />"}
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {/* his pick, 1 Dec 2026 (eye check 4.2, 3–5 links per level): «Fold into one» — Art and Blog share one link, both open on hover */}
            {navItems.filter((item) => item.key !== "blog").map((item) => item.key === "art" ? (
              <div key="art-blog" className="group relative">
                <Link
                  href={localizedHref("/art", resolvedLocale)}
                  aria-current={isActive("/art") || isActive("/blog") ? "page" : undefined}
                  className={cn("text-sm font-medium transition-colors duration-100", isActive("/art") || isActive("/blog") ? "text-primary" : "text-muted-foreground hover:text-primary")}
                >
                  {labels.art} · {labels.blog}
                </Link>
                <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity duration-100 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className="w-max rounded-lg border border-border bg-background/95 p-1.5 shadow-xl backdrop-blur">
                    {(["art", "blog"] as const).map((k) => (
                      <Link key={k} href={localizedHref(`/${k}`, resolvedLocale)} className="block rounded-md px-3 py-2 hover:bg-primary/10">
                        <span className={cn("block text-sm font-medium", isActive(`/${k}`) ? "text-primary" : "text-foreground")}>{labels[k]}</span>
                        <span className="mt-0.5 block whitespace-nowrap text-xs leading-snug text-muted-foreground">{tips[k]}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.key}
                href={localizedHref(item.href, resolvedLocale)}
                aria-current={item.key !== "contact" && isActive(item.href) ? "page" : undefined}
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

          <div className="flex items-center gap-1.5 md:gap-3">
            {/* phones: EN/RU sits in the menu, so the bar keeps Contact, Home and the menu */}
            <LanguageToggle locale={resolvedLocale} tip={tips.lang} className="hidden md:flex" />
            <Link
              href={localizedHref("/contact", resolvedLocale)}
              data-tip={tips.contact}
              className="mr-1 md:hidden rounded-md border border-primary/50 px-2.5 py-1 text-sm font-medium text-primary"
            >
              {labels.contact}
            </Link>
            {/* craft:mobile-navigation: Home next to the menu, the menu last in the top right */}
            <HomeButton className="md:hidden" />
            <ScreenMenu className="md:hidden" />
          </div>
        </div>
      </div>
    </nav>
  )
}
