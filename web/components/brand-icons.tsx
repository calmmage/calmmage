import {Github, Instagram, Mail} from "lucide-react"
import {cn} from "@/lib/utils"
import {booking} from "@/lib/offer/ladder"
import {hello, telegramDraft} from "@/lib/offer/actions"

/** Telegram's own logo (plane in a circle), one colour so it sits quietly with the text. */
export function TelegramLogo({className}: {className?: string}) {
  return (
    <svg viewBox="0 0 240 240" className={cn("h-4 w-4", className)} aria-hidden>
      <circle cx="120" cy="120" r="120" fill="currentColor" />
      <path
        fill="var(--background)"
        d="M54.3 118.8c35-15.2 58.3-25.3 70-30.2 33.3-13.9 40.3-16.3 44.8-16.4 1 0 3.2.2 4.7 1.4 1.2 1 1.5 2.3 1.7 3.3s.4 3.1.2 4.7c-1.8 19-9.6 65.1-13.6 86.3-1.7 9-5 12-8.2 12.3-7 .6-12.3-4.6-19-9-10.6-6.9-16.5-11.2-26.8-18-11.9-7.8-4.2-12.1 2.6-19.1 1.8-1.8 32.5-29.8 33.1-32.3.1-.3.1-1.5-.6-2.1-.7-.6-1.7-.4-2.5-.2-1.1.2-17.9 11.4-50.6 33.5-4.8 3.3-9.1 4.9-13 4.8-4.3-.1-12.5-2.4-18.7-4.4-7.5-2.4-13.5-3.7-13-7.9.3-2.2 3.3-4.4 8.9-6.7z"
      />
    </svg>
  )
}

/** design-code «Icons, not words»: the places as their logos, the name on hover. */
export function SocialIcons({className}: {className?: string}) {
  const links = [
    {label: "Write to me in Telegram", href: telegramDraft(`${hello} `), icon: <TelegramLogo />},
    {label: "Telegram channel: what I build and use, in Russian", href: booking.telegram, icon: <TelegramLogo className="opacity-60" />},
    {label: "GitHub", href: "https://github.com/calmmage", icon: <Github className="h-4 w-4" aria-hidden />},
    {label: "Instagram", href: "https://www.instagram.com/beware.life_is_awesome/", icon: <Instagram className="h-4 w-4" aria-hidden />},
    {label: `Email: ${booking.email}`, href: `mailto:${booking.email}`, icon: <Mail className="h-4 w-4" aria-hidden />},
  ]
  return (
    <div className={cn("-ml-2 flex items-center gap-0.5", className)}>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          data-tip={l.label}
          aria-label={l.label}
          {...(l.href.startsWith("mailto:") ? {} : {target: "_blank", rel: "noopener noreferrer"})}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground transition-colors duration-100 hover:bg-foreground/[0.06] hover:text-primary md:h-8 md:w-8"
        >
          {l.icon}
        </a>
      ))}
    </div>
  )
}
