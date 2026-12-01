import type {Metadata} from "next"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {DEMOS, HERO_DEFAULT} from "@/components/demoscene/catalog"
import {LabCard} from "@/components/lab/lab-card"
import Link from "next/link"
import {actionTip} from "@/lib/offer/tips"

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
        {/* tooltips-hover: the intro under the title is extra info → the title's tooltip */}
        <h1
          className="w-max max-w-full text-4xl font-semibold tracking-tight text-foreground md:text-5xl"
          data-tip={`${DEMOS.length} realtime pieces for the background of this site, each a different technique. Nothing here is a video once you open it: your graphics card draws every frame.`}
        >
          Demoscene lab
        </h1>
        <Link href="/contact?step=site" data-tip={`Want one behind your site? ${actionTip({href: "/contact?step=site"})}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
          Get one for your site →
        </Link>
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
