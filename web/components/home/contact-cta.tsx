import {CalendarDays} from "lucide-react"
import {TelegramLogo} from "../brand-icons"
import {Ring} from "../ring"
import {booking, hourPrice} from "@/lib/offer/ladder"
import {hello, telegramDraft} from "@/lib/offer/actions"
import {actionTip, nothingSent, policyTip} from "@/lib/offer/tips"

const quiet = "inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-100 hover:text-primary"

/** f) Booking on the landing. design-code «Type to create»: the task field itself, not a button to a form.
 * Enter or «Continue» opens /contact with the task typed in (plain GET: works without JS). The paid hour and Telegram sit beside it. */
export function ContactCta() {
  return (
    <section id="contact" className="scroll-mt-16">
      <div className="mx-auto max-w-6xl px-5 pb-10 pt-2 md:px-6 md:pb-14">
        <div className="mb-8 h-px bg-border/50 md:mb-10" aria-hidden />
        <h2 className="w-max text-2xl font-semibold tracking-tight text-foreground md:text-3xl" data-tip={policyTip}>Contact</h2>
        <form action="/contact" method="get" className="mt-4 flex max-w-2xl gap-2">
          <label className="sr-only" htmlFor="cta-task">
            What you want
          </label>
          <input
            id="cta-task"
            name="task"
            autoComplete="off"
            placeholder="What you want"
            data-tip="Your task in a few words; Continue opens the whole form with it filled in"
            className="h-11 min-w-0 flex-1 rounded-md border border-border bg-card/60 px-3 text-[15px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none md:h-10"
          />
          <button
            type="submit"
            data-tip={`Opens the task form with this filled in. ${nothingSent}`}
            className="inline-flex h-11 shrink-0 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 active:scale-[0.98] md:h-10"
          >
            Continue →
          </button>
        </form>
        <p className="mt-2 flex flex-wrap gap-x-6">
          <span className="inline-flex items-center gap-1">
          <a href={booking.consultation} target="_blank" rel="noopener noreferrer" data-tip={actionTip({href: booking.consultation})} className={quiet}>
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            Book a paid hour · {hourPrice} ↗
          </a>
          <Ring />
          </span>
          <a href={telegramDraft(`${hello} My task: `)} target="_blank" rel="noopener noreferrer" data-tip={`Telegram opens a chat with me, «${hello} My task:» already typed`} className={quiet}>
            <TelegramLogo className="h-3.5 w-3.5" />
            Write ↗
          </a>
        </p>
      </div>
    </section>
  )
}
