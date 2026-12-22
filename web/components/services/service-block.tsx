import Link from "next/link"
import {cases, shortTitle} from "@/lib/offer/cases"
import type {Service} from "@/lib/offer/services"
import {Cue} from "@/components/cue"
import {serviceBold, serviceIcon} from "@/lib/offer/cues"
import {actionTip} from "@/lib/offer/tips"
import {PayButtons} from "@/components/home/offer/shared"

/** Up to 5 case chips show whole; more → 4 and «+N more», the rest one click away on /work, filtered. */
const chipsShown = (n: number) => (n <= 5 ? n : 4)

/** One service: price, what you get, the real cases behind it, its next step. */
export function ServiceBlock({service: s}: {service: Service}) {
  const behind = cases.filter((c) => c.services.includes(s.id))
  const shown = chipsShown(behind.length)
  const Icon = serviceIcon[s.id]
  return (
    <article id={s.id} className="grid scroll-mt-20 gap-3 py-6 md:grid-cols-[16rem_1fr] md:gap-10">
      <div>
        <h3 className="flex items-start gap-2 text-lg font-semibold text-foreground">
          <Icon className="mt-[5px] h-[18px] w-[18px] shrink-0 text-primary" aria-hidden />
          {s.title}
        </h3>
        <p className="mt-0.5 text-[15px] font-semibold text-primary">{s.price}</p>
        <div className="flex flex-wrap gap-2 pt-3">
        {s.action.external ? (
          <a href={s.action.href} target="_blank" rel="noopener noreferrer" data-tip={actionTip(s.action)} className="inline-flex h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors duration-100 hover:border-primary hover:text-primary md:h-9">
            {s.action.label} ↗
          </a>
        ) : (
          <Link href={s.action.href} data-tip={actionTip(s.action)} className="inline-flex h-11 items-center rounded-md bg-primary/15 px-4 text-sm font-medium text-primary transition-colors duration-100 hover:bg-primary hover:text-primary-foreground md:h-9">
            {s.action.label}
          </Link>
        )}
        <PayButtons id={s.id} />
        </div>
      </div>
      <div>
        <p className="text-[15px] leading-relaxed text-foreground/80">
          <span data-tip={s.short ? s.line : undefined}>
            <Cue text={s.short ?? s.line} bold={serviceBold[s.id]} />
          </span>
        </p>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {s.get.map((g) => (
            <li key={g} className="flex gap-3">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-foreground/30" aria-hidden />
              <span>
                <Cue text={g} nums />
              </span>
            </li>
          ))}
        </ul>
        {behind.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <p className="mr-1 text-[11px] uppercase tracking-wider text-muted-foreground">Cases</p>
            <ul className="contents">
              {behind.slice(0, shown).map((c) => (
                <li key={c.id}>
                  <Link href={`/work/${c.id}`} data-tip={actionTip({href: `/work/${c.id}`})} className="inline-flex min-h-8 items-center rounded-md border border-border px-2 text-[13px] text-foreground/80 transition-colors duration-100 hover:border-primary hover:text-primary md:min-h-7">
                    {shortTitle(c)}
                  </Link>
                </li>
              ))}
              {behind.length > shown ? (
                <li>
                  <Link
                    href={`/work?service=${s.id}`}
                    data-tip={behind.slice(shown).map(shortTitle).join("\n")}
                    className="inline-flex min-h-8 items-center px-1.5 text-[13px] text-primary hover:underline md:min-h-7">
                    +{behind.length - shown} more →
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  )
}
