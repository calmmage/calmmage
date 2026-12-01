import Link from "next/link"
import {howItWorks, yourMove} from "@/lib/offer/services"
import {actionTip} from "@/lib/offer/tips"
import {PlayInView} from "@/components/play-in-view"
import {AgentsVisual, CallVisual, ResultVisual, TaskShot} from "./process-visuals"

const visuals = [CallVisual, AgentsVisual, ResultVisual]

/** How working with Petr goes (explaining): what you do now first, with the real form and its marks;
 * then each step says who does it, what you do meanwhile and what comes next, beside a visual. */
export function Process() {
  return (
    <section aria-labelledby="how-h" id="how" className="mt-10 scroll-mt-20">
      <h2 id="how-h" className="text-lg font-semibold text-foreground">
        Process
      </h2>

      <div className="mt-4 grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-pen">You, now</p>
          <p className="mt-1.5 text-xl font-medium leading-snug text-foreground">{yourMove.now}</p>
          <ol className="mt-3 space-y-1.5">
            {yourMove.lines.map((l, i) => (
              <li key={l} className="flex items-center gap-3 text-foreground/90">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pen font-mono text-xs font-semibold text-background">{i + 1}</span>
                {l}
              </li>
            ))}
          </ol>
          {/* tooltips-hover: «then press …» explains the button → the button's tooltip */}
          <Link
            href={yourMove.action.href}
            data-tip={`Then press ${yourMove.press.buttons[0]} or ${yourMove.press.buttons[1]}. ${yourMove.press.then}`}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/85 md:h-9">
            {yourMove.action.label} →
          </Link>
        </div>
        <TaskShot />
      </div>

      <p className="mt-10 text-sm text-muted-foreground">After you send it:</p>
      <ol className="mt-3 grid gap-8 md:grid-cols-3 md:gap-6">
        {howItWorks.map((s, i) => {
          const Visual = visuals[i]
          return (
            <li key={s.title} className="flex flex-col">
              <PlayInView>
                <Visual />
              </PlayInView>
              <p className="mt-3 flex items-center gap-2 font-mono text-xs text-primary">
                <span>{i + 1}</span>
                <span className="text-muted-foreground">·</span>
                <span className="uppercase tracking-wider">{s.who}</span>
              </p>
              <h3 className="mt-1 font-medium text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                <span className="font-medium text-pen">You: </span>
                {s.you}
              </p>
              {s.more ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {s.more.lead}{" "}
                  {s.more.links.map((l, j) => (
                    <span key={l.href}>
                      {j > 0 ? " · " : null}
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" data-tip={actionTip(l)} className="text-primary hover:underline">
                          {l.label} ↗
                        </a>
                      ) : (
                        <Link href={l.href} data-tip={actionTip(l)} className="text-primary hover:underline">
                          {l.label}
                        </Link>
                      )}
                    </span>
                  ))}
                </p>
              ) : null}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
