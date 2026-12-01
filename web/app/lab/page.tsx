import type {Metadata} from "next"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {DEMOS, HERO_DEFAULT} from "@/components/demoscene/catalog"
import {LabCard} from "@/components/lab/lab-card"

export const metadata: Metadata = {
  title: "Demoscene lab",
  description: "Realtime pieces for the calmmage.com hero, each a different technique, each running live in your browser.",
}

/** Every hero direction side by side: a film, the live link, and how it is made. */
export default function LabPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">Demoscene lab</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {DEMOS.length} realtime pieces for the background of this site, each a different technique. Nothing here is a
          video once you open it: your graphics card draws every frame.
        </p>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {DEMOS.map((d) => (
            <LabCard key={d.slug} demo={d} isHero={d.slug === HERO_DEFAULT} />
          ))}
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
