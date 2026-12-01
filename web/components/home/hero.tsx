import Link from "next/link"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"

/** a) Hero: the realtime demoscene piece behind who he is and the two next steps. */
export function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden pb-16 pt-28 md:items-center md:pb-0">
      <DemosceneCanvas />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/75 via-45% to-transparent to-75% md:bg-transparent md:bg-[radial-gradient(ellipse_at_15%_50%,oklch(0.08_0.02_240/0.9),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="max-w-xl">
          <h1 className="text-5xl font-bold tracking-tight text-foreground md:text-7xl">Petr Lavrov</h1>
          <p className="mt-5 text-2xl font-medium leading-snug text-foreground md:text-3xl">
            I set up AI agents so they do real work.
          </p>
          <p className="mt-4 text-base leading-relaxed text-foreground/75 md:text-lg">
            You tell me the task. You get the repository, a link that works, and a video of what you asked versus
            what was built.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Tell me your task
            </Link>
            <Link
              href="/work"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-foreground/25 bg-background/30 px-7 font-medium text-foreground backdrop-blur transition-colors hover:border-foreground/50"
            >
              See the work
            </Link>
          </div>
          <p className="mt-6 text-sm text-foreground/60">Zurich · LLM engineer at Superlinear · before: Google, Magic Leap</p>
        </div>
      </div>

      <p className="absolute bottom-4 right-6 z-10 hidden font-mono text-xs text-foreground/45 md:block">
        realtime shader · move the cursor
      </p>
    </section>
  )
}
