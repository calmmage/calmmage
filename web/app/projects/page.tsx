import {redirect} from "next/navigation"

// Old "Projects" page: its content now lives on /work.
export default function ProjectsPage() {
  redirect("/work")
}
