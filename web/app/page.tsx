import {Navigation} from "@/components/navigation"
import {Hero} from "@/components/home/hero"
import {Ladder} from "@/components/home/ladder"
import {Proof} from "@/components/home/proof"
import {ContactCta} from "@/components/home/contact-cta"
import {SiteFooter} from "@/components/site-footer"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <Hero />
      <Ladder />
      <Proof />
      <ContactCta />
      <SiteFooter />
    </main>
  )
}
