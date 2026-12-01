import type {Metadata} from "next"
import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {ServiceBlock} from "@/components/services/service-block"
import {howItWorks, objections, services} from "@/lib/offer/services"

export const metadata: Metadata = {
  title: "Services",
  description: "Consultation, agent setup, projects под ключ, an AI companion, websites, lectures and workshops. Petr Lavrov, Zurich.",
}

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
          <h2 id="how" className="text-xl font-semibold text-foreground">How it goes</h2>
          <ol className="mt-6 grid gap-8 md:grid-cols-3">
            {howItWorks.map((s, i) => (
              <li key={s.title} className="border-t border-primary/60 pt-4">
                <p className="font-mono text-xs text-primary">{i + 1}</p>
                <h3 className="mt-2 font-medium text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Services" className="mt-20 border-t border-border">
          {services.map((s) => (
            <ServiceBlock key={s.id} service={s} />
          ))}
        </section>

        <section aria-labelledby="doubts" className="mt-20">
          <h2 id="doubts" className="text-xl font-semibold text-foreground">What people asked me</h2>
          <dl className="mt-6 grid gap-8 md:grid-cols-2">
            {objections.map((o) => (
              <div key={o.q}>
                <dt className="text-foreground/90" title={o.q}>
                  &quot;{o.gloss}&quot;
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{o.a}</dd>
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
