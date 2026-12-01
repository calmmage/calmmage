import Link from "next/link"
import {DemosceneCanvas} from "@/components/demoscene/demoscene-canvas"
import {demoBySlug, nextDemo} from "@/components/demoscene/catalog"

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
            <div className="pointer-events-auto max-w-md">
              <Link href={`/lab#${slug}`} className="font-mono text-xs text-white/70 hover:text-white">
                ← Demoscene lab
              </Link>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">{d.title}</h1>
              <p className="mt-1 hidden text-sm text-white/70 md:block">{d.line}</p>
            </div>
            <Link
              href={`/lab/${next.slug}`}
              className="pointer-events-auto inline-flex h-11 shrink-0 items-center rounded-lg border border-white/25 bg-black/30 px-4 text-sm backdrop-blur hover:border-white/60"
            >
              Next: {next.title} →
            </Link>
          </header>
          <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-5 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] [text-shadow:0_1px_10px_rgb(0_0_0/0.9)] md:p-8 md:pt-20">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <p className="text-sm text-white/80">{d.hint}</p>
                <p className="mt-1 font-mono text-xs text-white/60">{d.stack}</p>
              </div>
              <Link
                href={`/contact?demo=${slug}`}
                className="pointer-events-auto inline-flex h-11 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Want one behind your site? Ask →
              </Link>
            </div>
          </footer>
        </>
      )}
    </main>
  )
}
