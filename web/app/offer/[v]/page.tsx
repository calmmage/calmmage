import type {Metadata} from "next"
import {notFound} from "next/navigation"
import {HomePage, offerVersions, type OfferVersion} from "@/components/home/home-page"
import {site} from "@/lib/site"

/** The home page with another version of the offer. Not indexed; the home page is canonical. */
export const metadata: Metadata = {
  robots: {index: false, follow: true},
  alternates: {canonical: site.url},
}

export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(offerVersions).map((v) => ({v}))
}

export default function OfferPreview({params}: {params: {v: string}}) {
  if (!(params.v in offerVersions)) notFound()
  return <HomePage offer={params.v as OfferVersion} />
}
