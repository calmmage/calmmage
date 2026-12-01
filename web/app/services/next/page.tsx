import type {Metadata} from "next"
import {ServicesView} from "@/components/services/services-view"
import {site} from "@/lib/site"

/** redesign-enhance proposal: /services with the services on the first screen. Not indexed; /services is canonical. */
export const metadata: Metadata = {
  title: "Services",
  robots: {index: false, follow: true},
  alternates: {canonical: `${site.url}/services`},
}

export default function NextServices() {
  return <ServicesView servicesFirst />
}
