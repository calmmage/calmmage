import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {ServiceBlock} from "@/components/services/service-block"
import {Process} from "@/components/services/process"
import {ServicesContents} from "@/components/services/contents"
import {PageWhy} from "@/components/page-why"
import {objections, services, type ServiceId} from "@/lib/offer/services"
import {tracks} from "@/lib/offer/tracks"
import {Cue} from "@/components/cue"
import {answerBold, trackIcon} from "@/lib/offer/cues"
import {actionTip, formTip} from "@/lib/offer/tips"

/** Six services in two groups of three, under his track names from the landing (authentic-secretary: 3–5 items a level). */
const groups: {track: "build" | "learn"; ids: ServiceId[]}[] = [
  {track: "build", ids: ["agent-setup", "turnkey", "site"]},
  {track: "learn", ids: ["consulting", "companion", "workshop"]},
]

/** c) Personal services page: what you can buy and for how much on the first screen, Process after it (redesign-enhance). */
export function ServicesView() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-24 md:px-6 md:pt-28">
        {/* tooltips-hover: the line under the title → the title's tooltip */}
        <div className="flex items-center gap-3">
        <h1
          className="w-max text-3xl font-semibold tracking-tight text-foreground md:text-4xl"
          data-tip="Honestly, I fell in love with AI almost at once and understood: this is my thing. Now I enjoy it in a million different ways."
        >
          Services
        </h1>
        <PageWhy page="services" />
        </div>
        <ServicesContents />

        {groups.map((g) => {
          const Icon = trackIcon[g.track]
          return (
          <section key={g.track} id={g.track} aria-labelledby={`${g.track}-h`} className="mt-12 scroll-mt-20">
            <h2 id={`${g.track}-h`} data-tip={tracks.find((t) => t.id === g.track)?.lead} className="inline-flex items-center gap-2.5 text-xl font-semibold text-foreground">
              <Icon className="h-5 w-5 text-primary" aria-hidden />
              {tracks.find((t) => t.id === g.track)?.label}
            </h2>
            <div className="mt-1 md:pl-6">
              {g.ids.map((id) => services.find((s) => s.id === id)).map((s) => (s ? <ServiceBlock key={s.id} service={s} /> : null))}
            </div>
          </section>
          )
        })}

        <Process />

        <section aria-labelledby="doubts" className="mt-12">
          <h2 id="doubts" className="scroll-mt-20 text-lg font-semibold text-foreground">Objections</h2>
          <dl className="mt-3 grid gap-6 md:grid-cols-3">
            {objections.map((o) => (
              <div key={o.q} className="hover-row">
                {/* dont-shit-in-my-eyes «Icons should be ACCENTS not PADDING»: the amber line marks a doubt, no icon on each */}
                <dt className="w-fit border-l-2 border-pen/60 pl-3 italic text-foreground/90" data-tip={o.q}>
                  &quot;{o.gloss}&quot;
                </dt>
                <dd className="mt-2 pl-[calc(0.75rem+2px)] text-sm leading-relaxed text-muted-foreground">
                  <Cue text={o.a} bold={answerBold} />
                </dd>
                <dd className="pl-[calc(0.75rem+2px)]">
                  <Link href={o.action.href} data-tip={actionTip(o.action)} className="dim-until-hover inline-flex min-h-9 items-center text-sm font-medium text-primary hover:underline">
                    {o.action.label} →
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-10 flex gap-2.5">
          <Link href="/contact" data-tip={formTip} className="inline-flex h-11 flex-1 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-100 hover:bg-primary/85 sm:flex-none md:h-9">
            Tell me your task
          </Link>
          <Link href="/work" data-tip="All cases month by month: search, filter by service, a preview of each" className="inline-flex h-11 flex-1 items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors duration-100 hover:border-primary hover:text-primary sm:flex-none md:h-9">
            See all cases
          </Link>
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}

