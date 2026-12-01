import {CalendarDays} from "lucide-react"
import {Cue} from "@/components/cue"
import {TelegramLogo} from "../brand-icons"
import {booking} from "@/lib/offer/ladder"
import {hello, telegramDraft} from "@/lib/offer/actions"

const quiet = "inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-100 hover:text-primary"

/** f) Booking on the landing. design-code «Type to create»: the task field itself, not a button to a form.
 * Enter or «Continue» opens /contact with the task typed in (plain GET: works without JS). The paid hour and Telegram sit beside it. */
export function ContactCta() {
  return (
    <section id="contact">
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-6 md:py-14">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Contact</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          <Cue text="Professional work is paid by default. I also choose projects and people I want to give my time to." bold={["paid by default"]} />
        </p>
        <form action="/contact" method="get" className="mt-6 flex max-w-2xl gap-2">
          <label className="sr-only" htmlFor="cta-task">
            What you want
          </label>
          <input
            id="cta-task"
            name="task"
            autoComplete="off"
            placeholder="What you want"
            className="h-11 min-w-0 flex-1 rounded-md border border-border bg-card/60 px-3 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none md:h-10"
          />
          <button
            type="submit"
            title="Opens the task form with this filled in. Nothing is sent yet."
            className="inline-flex h-11 shrink-0 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 active:scale-[0.98] md:h-10"
          >
            Continue →
          </button>
        </form>
        <p className="mt-2 flex flex-wrap gap-x-6">
          <a href={booking.consultation} target="_blank" rel="noopener noreferrer" className={quiet}>
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            Book a paid hour · 500 CHF ↗
          </a>
          <a href={telegramDraft(`${hello} My task: `)} target="_blank" rel="noopener noreferrer" title="Write in Telegram" className={quiet}>
            <TelegramLogo className="h-3.5 w-3.5" />
            Write ↗
          </a>
        </p>
      </div>
    </section>
  )
}
