import Link from "next/link"
import {howItWorks, yourMove} from "@/lib/offer/services"
import {AgentsVisual, CallVisual, ResultVisual, TaskShot} from "./process-visuals"

const visuals = [CallVisual, AgentsVisual, ResultVisual]

/** How working with Petr goes (explaining): what you do now first, with the real form and its marks;
 * then each step says who does it, what you do meanwhile and what comes next, beside a visual. */
export function Process() {
  return (
    <section aria-labelledby="how-h" id="how" className="mt-16 scroll-mt-24">
      <h2 id="how-h" className="text-xl font-semibold text-foreground">
        Process
      </h2>

      <div className="mt-6 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-12">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-pen">You, now</p>
          <p className="mt-2 text-2xl font-medium leading-snug text-foreground">{yourMove.now}</p>
          <ol className="mt-4 space-y-2">
            {yourMove.lines.map((l, i) => (
              <li key={l} className="flex items-center gap-3 text-foreground/90">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pen font-mono text-xs font-semibold text-background">{i + 1}</span>
                {l}
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Then press <b className="font-medium text-foreground">{yourMove.press.buttons[0]}</b> or{" "}
            <b className="font-medium text-foreground">{yourMove.press.buttons[1]}</b>. {yourMove.press.then}
          </p>
          <Link href={yourMove.action.href} className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            {yourMove.action.label} →
          </Link>
        </div>
        <TaskShot />
      </div>

      <p className="mt-14 text-sm text-muted-foreground">After you send it:</p>
      <ol className="mt-4 grid gap-10 md:grid-cols-3 md:gap-6">
        {howItWorks.map((s, i) => {
          const Visual = visuals[i]
          return (
            <li key={s.title} className="flex flex-col">
              <Visual />
              <p className="mt-4 flex items-center gap-2 font-mono text-xs text-primary">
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
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          {l.label} ↗
                        </a>
                      ) : (
                        <Link href={l.href} className="text-primary hover:underline">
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
