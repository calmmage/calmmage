import type {Metadata} from "next"
import {HomePage, shippedOffer} from "@/components/home/home-page"
import {site} from "@/lib/site"

/** redesign-enhance proposal: the landing next to the live one. Not indexed; the home page is canonical. */
export const metadata: Metadata = {
  robots: {index: false, follow: true},
  alternates: {canonical: site.url},
}

export default function NextHome() {
  return <HomePage offer={shippedOffer} look="next" />
}
