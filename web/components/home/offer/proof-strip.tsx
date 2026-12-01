import Link from "next/link"
import {caseById, shortTitle} from "@/lib/offer/cases"
import type {Track} from "@/lib/offer/tracks"
import {CaseState} from "@/components/work/case-state"
import {actionTip} from "@/lib/offer/tips"
import {GitBranch, Link2, Video, type LucideIcon} from "lucide-react"

/** What you get, one icon per thing: repo, url, demo video. */
const getIcon: Record<string, LucideIcon> = {repo: GitBranch, url: Link2, "demo video": Video}
/** What each thing is, on hover (Process step 3 and his 25 Oct 2026 note). */
const getTip: Record<string, string> = {
  repo: "The code, yours: a repository you keep",
  url: "A live link: open it, send it on",
  "demo video": "What you asked for versus what got made",
}

/** Under a track: what you get (his words, left to right), then the real cases that show it. Each opens the whole case. */
export function ProofStrip({track}: {track: Track}) {
  const shown = track.proof.map(caseById).filter((c) => c !== undefined)
  // A state every case here shares says nothing: show it only when they differ.
  const statesDiffer = new Set(shown.map((c) => c.state.label)).size > 1
  return (
    <div className="mt-4 grid gap-3 md:grid-cols-[auto_1fr] md:items-start md:gap-8">
      {track.get ? (
        <div className="text-sm text-muted-foreground md:pt-2">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            You get <span aria-hidden>→</span>
            {track.get.split(" + ").map((g, i) => {
              const Icon = getIcon[g]
              return (
                <span key={g} className="inline-flex items-center gap-1 font-semibold text-foreground" data-tip={getTip[g]}>
                  {i > 0 ? <span className="mr-1 font-normal text-muted-foreground">+</span> : null}
                  {Icon ? <Icon className="h-3.5 w-3.5 text-primary" aria-hidden /> : null}
                  {g}
                </span>
              )
            })}
          </p>
          {/* explaining: the words here, the steps with pictures one click away */}
          <Link href="/services#how" data-tip={actionTip({href: "/services#how"})} className="mt-1 inline-flex min-h-9 items-center text-primary hover:underline">
            How it goes →
          </Link>
        </div>
      ) : null}
      <ul className={track.get ? "grid gap-2 sm:grid-cols-3" : "grid gap-2 sm:grid-cols-3 md:col-span-2"} aria-label="Real cases">
        {shown.map((c) => (
          <li key={c.id}>
            <Link
              href={`/work/${c.id}`}
              data-tip={actionTip({href: `/work/${c.id}`})}
              className="lift group flex h-full flex-col gap-1.5 rounded-md border border-border px-3 py-2"
            >
              <span className="text-sm font-medium text-foreground transition-colors duration-150 ease-out group-hover:text-primary">
                {shortTitle(c)} <span aria-hidden className="text-primary opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100">→</span>
              </span>
              <CaseState c={c} state={statesDiffer} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
