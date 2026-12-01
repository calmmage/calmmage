import type {Metadata} from "next"
import {ServicesView} from "@/components/services/services-view"

export const metadata: Metadata = {
  title: "Services",
  description: "Consultation, agent setup, projects под ключ, an AI companion, websites, lectures and workshops. Petr Lavrov, Zurich.",
}

export default function ServicesPage() {
  return <ServicesView />
}
