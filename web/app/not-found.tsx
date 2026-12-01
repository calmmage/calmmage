import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"

/** A dead link still leads somewhere: the cases, or the task form. */
export default function NotFound() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <p className="font-mono text-xs text-muted-foreground">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">This page isn&apos;t here</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          The link may be old. What was asked, what got built, what people said is all on Cases.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/work" className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-7 font-medium text-primary-foreground hover:bg-primary/90">
            See the cases
          </Link>
          <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-7 font-medium text-foreground hover:border-primary hover:text-primary">
            Tell me your task
          </Link>
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
