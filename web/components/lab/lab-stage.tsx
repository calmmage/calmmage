import Link from "next/link"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"
import {DEMOS, demoBySlug, nextDemo} from "@/components/demoscene/catalog"

/** Full-screen stage: the piece, its name, how to play, and the way back. `bare` = the piece alone (films). */
export function LabStage({slug, bare = false}: {slug: string; bare?: boolean}) {
  const d = demoBySlug(slug)!
  const next = nextDemo(slug)
  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-black text-white">
      <DemosceneCanvas key={slug} slug={slug} interactive />
      {!bare && (
        <>
          <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 bg-gradient-to-b from-black/80 via-black/45 to-transparent p-5 pb-16 [text-shadow:0_1px_10px_rgb(0_0_0/0.9)] md:p-8 md:pb-20">
            {/* tooltips-hover: the piece first; its controls come up under the pointer, what it is lives in the tooltips */}
            <div className="dim-until-hover pointer-events-auto max-w-md">
              <Link href={`/lab#${slug}`} data-tip={`All ${DEMOS.length} pieces side by side, with films`} className="font-mono text-xs text-white/70 hover:text-white">
                ← Demoscene lab
              </Link>
              <h1 className="mt-2 w-max max-w-full text-2xl font-semibold tracking-tight md:text-3xl" data-tip={d.line}>{d.title}</h1>
            </div>
            <Link
              href={`/lab/${next.slug}`}
              data-tip={`${next.title}: ${next.line}`}
              className="dim-until-hover pointer-events-auto inline-flex h-11 shrink-0 items-center rounded-lg border border-white/25 bg-black/30 px-4 text-sm backdrop-blur hover:border-white/60"
            >
              Next: {next.title} →
            </Link>
          </header>
          <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] [text-shadow:0_1px_10px_rgb(0_0_0/0.9)] md:p-8 md:pt-20">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <p className="dim-until-hover pointer-events-auto text-sm text-white/80" data-tip={`How it is made: ${d.stack}`}>{d.hint}</p>
              <Link
                href={`/contact?demo=${slug}`}
                data-tip={`Want this behind your site? The task form, «A website» picked, «a realtime background like ${d.title}» already written. Nothing is sent until you press send.`}
                className="dim-until-hover pointer-events-auto inline-flex h-11 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Get one for your site →
              </Link>
            </div>
          </footer>
        </>
      )}
    </main>
  )
}
