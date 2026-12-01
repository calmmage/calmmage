import type {Metadata} from "next"
import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {ServiceBlock} from "@/components/services/service-block"
import {howItWorks, objections, services, type ServiceId} from "@/lib/offer/services"
import {tracks} from "@/lib/offer/tracks"

export const metadata: Metadata = {
  title: "Services",
  description: "Consultation, agent setup, projects под ключ, an AI companion, websites, lectures and workshops. Petr Lavrov, Zurich.",
}

/** Six services in two groups of three, under his track names from the landing (authentic-secretary: 3–5 items a level). */
const groups: {track: "build" | "learn"; ids: ServiceId[]}[] = [
  {track: "build", ids: ["agent-setup", "turnkey", "site"]},
  {track: "learn", ids: ["consulting", "companion", "workshop"]},
]

/** c) Personal services page. */
export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">Services</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Honestly, I fell in love with AI almost at once and understood: this is my thing. Now I enjoy it in a million
          different ways.
        </p>

        <section aria-labelledby="how" className="mt-16">
          <h2 id="how" className="text-xl font-semibold text-foreground">Process</h2>
          <ol className="mt-6 grid gap-8 md:grid-cols-3">
            {howItWorks.map((s, i) => (
              <li key={s.title} className="border-t border-primary/60 pt-4">
                <p className="font-mono text-xs text-primary">{i + 1}</p>
                <h3 className="mt-2 font-medium text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/contact" className="mt-8 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
            It starts with your task: tell me →
          </Link>
        </section>

        {groups.map((g) => (
          <section key={g.track} id={g.track} aria-labelledby={`${g.track}-h`} className="mt-20 scroll-mt-24">
            <h2 id={`${g.track}-h`} className="text-xl font-semibold text-foreground">
              {tracks.find((t) => t.id === g.track)?.label}
            </h2>
            <div className="mt-6 border-t border-border">
              {g.ids.map((id) => services.find((s) => s.id === id)).map((s) => (s ? <ServiceBlock key={s.id} service={s} /> : null))}
            </div>
          </section>
        ))}

        <section aria-labelledby="doubts" className="mt-20">
          <h2 id="doubts" className="text-xl font-semibold text-foreground">Objections</h2>
          <dl className="mt-6 grid gap-8 md:grid-cols-2">
            {objections.map((o) => (
              <div key={o.q}>
                <dt className="text-foreground/90" title={o.q}>
                  &quot;{o.gloss}&quot;
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{o.a}</dd>
                <dd>
                  <Link href={o.action.href} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline">
                    {o.action.label} →
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-20 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground hover:bg-primary/90">
            Tell me your task
          </Link>
          <Link href="/work" className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-7 font-medium text-foreground hover:border-primary hover:text-primary">
            See all cases
          </Link>
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
