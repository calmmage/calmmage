import Link from "next/link"
import {booking} from "@/lib/offer/ladder"
import {hello, telegramDraft} from "@/lib/offer/actions"

const outline =
  "flex h-14 items-center justify-center rounded-lg border border-border px-6 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"

/** f) Booking on the landing: the three ways to start, the task first. Telegram opens his DM with the first line typed. */
export function ContactCta() {
  return (
    <section className="border-t border-border/60">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Contact</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Professional work is paid by default. I also choose projects and people I want to give my time to.
        </p>
        <div className="mt-10 grid gap-3 sm:grid-cols-3">
          <Link
            href="/contact"
            className="flex h-14 items-center justify-center rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Write the task
          </Link>
          <a href={booking.consultation} target="_blank" rel="noopener noreferrer" className={outline}>
            Book a paid hour · 500 CHF ↗
          </a>
          <a href={telegramDraft(`${hello} My task: `)} target="_blank" rel="noopener noreferrer" className={outline}>
            Write in Telegram ↗
          </a>
        </div>
      </div>
    </section>
  )
}
