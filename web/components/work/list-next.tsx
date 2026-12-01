import Link from "next/link"
import {services, type ServiceId} from "@/lib/offer/services"
import {actionTip} from "@/lib/offer/tips"

/** Under the list: the next step for what is shown, the filtered service's own action or the task form. */
export function ListNext({filter}: {filter: ServiceId | "all"}) {
  const s = services.find((x) => x.id === filter)
  const action = s?.action ?? {label: "Tell me your task", href: "/contact"}
  const cls =
    "inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 active:scale-[0.98] md:h-9"
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <p className="text-base text-foreground">{s ? `${s.title} · ${s.price}` : "Want one like these?"}</p>
      {"external" in action && action.external ? (
        <a href={action.href} target="_blank" rel="noopener noreferrer" data-tip={actionTip(action)} className={cls}>
          {action.label} ↗
        </a>
      ) : (
        <Link href={action.href} data-tip={actionTip(action)} className={cls}>
          {action.label}
        </Link>
      )}
    </div>
  )
}
