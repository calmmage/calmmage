import type {Metadata} from "next"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {CaseList} from "@/components/work/case-list"

export const metadata: Metadata = {
  title: "Cases",
  description: "Real cases: what was asked, what got built, what people said.",
}

/** d) Proof: all cases. */
export default function WorkPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">Cases</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          What was asked, what got built, what people said. Newest first.
        </p>
        <CaseList />
      </div>
      <SiteFooter />
    </main>
  )
}
