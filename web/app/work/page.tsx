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
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-24 md:px-6 md:pt-28">
        {/* tooltips-hover: no line under the title; it is the title's tooltip */}
        <h1 className="w-max text-3xl font-semibold tracking-tight text-foreground md:text-4xl" data-tip="What was asked, what got built, what people said">
          Cases
        </h1>
        <CaseList />
      </div>
      <SiteFooter />
    </main>
  )
}
