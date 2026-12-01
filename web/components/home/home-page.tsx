import {Navigation} from "@/components/navigation"
import {Hero} from "@/components/home/hero"
import {Ladder} from "@/components/home/ladder"
import {OfferTracks} from "@/components/home/offer/tracks"
import {OfferDial} from "@/components/home/offer/dial"
import {Proof} from "@/components/home/proof"
import {ContactCta} from "@/components/home/contact-cta"
import {SiteFooter} from "@/components/site-footer"
import {LookProvider, type Look} from "./look"

/** Three versions of one offer (multi-render, 1 Dec 2026): A by price, B by what you need, C by how much of me. */
export const offerVersions = {a: Ladder, b: OfferTracks, c: OfferDial} as const
export type OfferVersion = keyof typeof offerVersions

/** The shipped version; the others stay at /offer/<v>. */
export const shippedOffer: OfferVersion = "b"

export function HomePage({offer, look = "before"}: {offer: OfferVersion; look?: Look}) {
  const Offer = offerVersions[offer]
  return (
    <LookProvider value={look}>
      <main className="min-h-screen bg-background">
        <Navigation />
        <Hero />
        <Offer />
        <Proof look={look} />
        <ContactCta />
        <SiteFooter />
      </main>
    </LookProvider>
  )
}
