import type {Metadata} from "next"
import {notFound} from "next/navigation"
import {DEMOS, demoBySlug} from "@/components/demoscene/catalog"
import {LabStage} from "@/components/lab/lab-stage"


export function generateStaticParams() {
  return DEMOS.map((d) => ({slug: d.slug}))
}

export function generateMetadata({params}: {params: {slug: string}}): Metadata {
  const d = demoBySlug(params.slug)
  return d ? {title: `${d.title} · Demoscene lab`, description: d.line} : {}
}

/** One direction full screen, with drag and keys allowed. ?film=1 hides the overlay for recording. */
export default function LabDemoPage({params, searchParams}: {params: {slug: string}; searchParams: {film?: string}}) {
  const d = demoBySlug(params.slug)
  if (!d) notFound()
  return <LabStage slug={d.slug} bare={searchParams.film === "1"} />
}
