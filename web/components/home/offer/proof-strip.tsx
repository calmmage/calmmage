import Link from "next/link"
import {caseById, shortTitle} from "@/lib/offer/cases"
import type {Track} from "@/lib/offer/tracks"
import {CaseState} from "@/components/work/case-state"

/** Under a track: what you get (his words, left to right), then the real cases that show it. Each opens the whole case. */
export function ProofStrip({track}: {track: Track}) {
  const shown = track.proof.map(caseById).filter((c) => c !== undefined)
  return (
    <div className="mt-4 grid gap-3 md:grid-cols-[auto_1fr] md:items-start md:gap-8">
      {track.get ? (
        <div className="text-sm text-muted-foreground md:pt-2">
          <p className="flex items-center gap-2">
            You get <span aria-hidden>→</span>
            <span className="font-medium text-foreground">{track.get}</span>
          </p>
          {/* explaining: the words here, the steps with pictures one click away */}
          <Link href="/services#how" className="mt-1 inline-flex min-h-9 items-center text-primary hover:underline">
            How it goes →
          </Link>
        </div>
      ) : null}
      <ul className={track.get ? "grid gap-2 sm:grid-cols-3" : "grid gap-2 sm:grid-cols-3 md:col-span-2"} aria-label="Real cases">
        {shown.map((c) => (
          <li key={c.id}>
            <Link
              href={`/work/${c.id}`}
              title={c.outcome}
              className="group flex h-full flex-col gap-1.5 rounded-md border border-border px-3 py-2 transition-colors duration-100 hover:border-primary"
            >
              <span className="text-sm font-medium text-foreground group-hover:text-primary">
                {shortTitle(c)} <span aria-hidden className="text-muted-foreground group-hover:text-primary">→</span>
              </span>
              <CaseState c={c} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
