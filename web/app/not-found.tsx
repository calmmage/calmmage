import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {formTip} from "@/lib/offer/tips"

/** A dead link still leads somewhere: the cases, or the task form. */
export default function NotFound() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="mt-2 w-max max-w-full text-4xl font-semibold tracking-tight text-foreground md:text-5xl" data-tip="The link may be old">
          This page isn&apos;t here
        </h1>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/work" data-tip="What was asked, what got built, what people said" className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium md:h-10 text-primary-foreground hover:bg-primary/90">
            See the cases
          </Link>
          <Link href="/contact" data-tip={formTip} className="inline-flex h-11 items-center justify-center rounded-md border border-border px-5 text-sm font-medium md:h-10 text-foreground hover:border-primary hover:text-primary">
            Tell me your task
          </Link>
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
